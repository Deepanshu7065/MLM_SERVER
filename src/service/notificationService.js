import { Op } from "sequelize";
import sequelize from "../DB/sequelize.js";
import { Booking, Courses, Invoice, Notification, NotificationMessage, Order, User } from "../Modal/index.js";
import { ordersWithPaidRates } from "./rateService.js";
import { PushGone } from "./webPush.js";
import { recipientReady, recipients, sendTo, sendableWhere, warnIfNotReady } from "./notificationChannels.js";

const MAX_ATTEMPTS = 5;
const RETRY_EVERY_MS = 2 * 60_000;

const NOBODY = "-"; // kept in notifications.phone when there was no one to send to

const TITLES = { booked: "New booking", completed: "Booking completed", cancelled: "Booking cancelled" };

const SLOT_LABEL = {
    "09:00-11:00": "9 AM to 11 AM",
    "11:00-13:00": "11 AM to 1 PM",
    "14:00-16:00": "2 PM to 4 PM",
    "16:00-18:00": "4 PM to 6 PM",
};

const visitText = (b) => {
    if (!b?.visit_date) return "Not scheduled yet";
    const day = new Date(`${b.visit_date}T00:00:00Z`)
        .toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    return `${day}, ${SLOT_LABEL[b.visit_slot] ?? b.visit_slot}`;
};

/**
 * Records a booking event and messages the owner. Call it after the change is saved, without
 * waiting for it: it never throws, so a problem with one of the channels cannot affect a payment or booking.
 */
export async function notifyBooking(event, orderId, by) {
    try {
        const found = await Order.findByPk(orderId, {
            include: [
                { model: User, as: "user", attributes: ["name", "phone"] },
                { model: Courses, as: "ordered_courses", through: { attributes: [] } },
                { model: Booking, as: "booking" },
                { model: Invoice, as: "invoice" },
            ],
        });
        if (!found) return;
        const [order] = await ordersWithPaidRates([found]);

        const phone = order.booking?.phone || order.user?.phone;
        const details = {
            title: by ? `${TITLES[event]} by ${by}` : TITLES[event],
            booking: `#${order.orderId}`,
            customer: [order.user?.name, phone].filter(Boolean).join(", "),
            services: order.ordered_courses
                .map((s) => (s.rate_label ? `${s.course_name} (${s.rate_label})` : s.course_name)).join(", "),
            amount: `Rs ${Number(order.totalAmount).toLocaleString("en-IN")}`,
            visit: visitText(order.booking),
            invoice_no: order.invoice?.invoice_no ?? null,
        };
        const to = (await recipients()).map((phone) => ({ phone, status: recipientReady(phone) ? "pending" : "off" }));
        const created = await sequelize.transaction(async (transaction) => {
            const [row, isNew] = await Notification.findOrCreate({
                where: { orderId: order.orderId, event },
                defaults: { phone: to[0]?.phone ?? NOBODY, details, status: to[0]?.status ?? "off" },
                transaction,
            });
            if (!isNew) return [];
            return NotificationMessage.bulkCreate(
                to.map((message) => ({ notificationId: row.id, ...message })),
                { transaction },
            );
        });
        warnIfNotReady();
        await Promise.all(created.map((message) => deliver(message)));
    } catch (err) {
        console.error("Notification error:", err.message);
    }
}

async function deliver({ id, phone }) {
    if (!recipientReady(phone)) return;
    // Only one caller can move a row from pending to sending, so nothing is sent twice.
    const [claimed] = await NotificationMessage.update({ status: "sending" }, { where: { id, status: "pending" } });
    if (!claimed) return;

    const row = await NotificationMessage.findByPk(id, { include: [{ model: Notification, as: "notification" }] });
    const attempts = row.attempts + 1;
    try {
        const message_id = await sendTo(row.phone, row.notification.details, row.notification.orderId);
        await row.update({ status: "sent", attempts, message_id, sent_at: new Date(), error: null });
    } catch (err) {
        if (err instanceof PushGone) return row.destroy();
        console.error(`Message for booking #${row.notification.orderId} failed:`, err.message);
        await row.update({
            status: attempts >= MAX_ATTEMPTS ? "failed" : "pending",
            attempts,
            error: String(err.message).slice(0, 300),
        });
    }
}

/** One status for the whole notification: "sent" only when every number, chat and browser got it. */
export function overallStatus(messages) {
    if (!messages.length) return "off";
    return ["failed", "off", "pending", "sending"].find((s) => messages.some((m) => m.status === s)) ?? "sent";
}

/**
 * Admin pressed "Send again". Sends only where the message did not arrive.
 * Returns all its messages, or null when everything was already sent.
 */
export async function resend(notificationId) {
    if (!(await Notification.count({ where: { id: notificationId } }))) return null;
    const waiting = { notificationId, status: ["failed", "off", "pending"] };
    const total = await NotificationMessage.count({ where: { notificationId } });
    if (total && !(await NotificationMessage.count({ where: waiting }))) return null;

    const phones = await recipients();
    // A number, chat or browser that is no longer set up gets nothing, and a new one is added.
    await NotificationMessage.destroy({ where: { ...waiting, phone: { [Op.notIn]: phones } } });
    await NotificationMessage.bulkCreate(phones.map((phone) => ({ notificationId, phone, status: "off" })), { ignoreDuplicates: true });
    const ready = phones.filter(recipientReady);
    await NotificationMessage.update({ status: "pending", attempts: 0, error: null }, { where: { ...waiting, phone: ready } });

    const rows = await NotificationMessage.findAll({ where: { notificationId, status: "pending" }, attributes: ["id", "phone"] });
    await Promise.all(rows.map((row) => deliver(row)));
    return NotificationMessage.findAll({ where: { notificationId }, order: [["id", "ASC"]] });
}

/** Notifications saved before there were several numbers get their one message row. Safe to repeat. */
async function addMissingMessages() {
    await sequelize.query(`
        INSERT INTO notification_messages ("notificationId", phone, status, attempts, error, message_id, sent_at, created_at, updated_at)
        SELECT n.id, n.phone, n.status, n.attempts, n.error, n.message_id, n.sent_at, n.created_at, n.updated_at
        FROM notifications n
        WHERE n.phone <> '-' AND NOT EXISTS (SELECT 1 FROM notification_messages m WHERE m."notificationId" = n.id)
        ON CONFLICT DO NOTHING`);
}

/** Sends messages again after a channel or network problem, or a server restart. */
export function startNotificationRetries() {
    warnIfNotReady();
    addMissingMessages().catch((err) => console.error("Notification upgrade error:", err.message));
    const run = async () => {
        const sendable = sendableWhere();
        if (!sendable) return;
        try {
            await NotificationMessage.update(
                { status: "pending" },
                { where: { status: "sending", updated_at: { [Op.lt]: new Date(Date.now() - 5 * 60_000) } } },
            );
            const waiting = await NotificationMessage.findAll({ where: { status: "pending", ...sendable }, attributes: ["id", "phone"], order: [["id", "ASC"]], limit: 20 });
            for (const message of waiting) await deliver(message);
        } catch (err) {
            console.error("Notification retry error:", err.message);
        }
    };
    setInterval(run, RETRY_EVERY_MS).unref();
}
