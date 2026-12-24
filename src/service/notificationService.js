import { Op } from "sequelize";
import { Booking, Courses, Notification, Order, User } from "../Modal/index.js";
import { ordersWithPaidRates } from "./rateService.js";
import { notifyPhone, sendBookingUpdate, whatsappReady } from "./whatsapp.js";

const MAX_ATTEMPTS = 5;
const RETRY_EVERY_MS = 2 * 60_000;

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
 * waiting for it: it never throws, so a WhatsApp problem cannot affect a payment or booking.
 */
export async function notifyBooking(event, orderId, by) {
    try {
        const found = await Order.findByPk(orderId, {
            include: [
                { model: User, as: "user", attributes: ["name", "phone"] },
                { model: Courses, as: "ordered_courses", through: { attributes: [] } },
                { model: Booking, as: "booking" },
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
        };
        const [row, isNew] = await Notification.findOrCreate({
            where: { orderId: order.orderId, event },
            defaults: { phone: notifyPhone(), details, status: whatsappReady() ? "pending" : "off" },
        });
        if (isNew) await deliver(row.id);
    } catch (err) {
        console.error("Notification error:", err.message);
    }
}

async function deliver(id) {
    if (!whatsappReady()) return;
    // Only one caller can move a row from pending to sending, so nothing is sent twice.
    const [claimed] = await Notification.update({ status: "sending" }, { where: { id, status: "pending" } });
    if (!claimed) return;

    const row = await Notification.findByPk(id);
    const attempts = row.attempts + 1;
    try {
        const message_id = await sendBookingUpdate(row.phone, row.details);
        await row.update({ status: "sent", attempts, message_id, sent_at: new Date(), error: null });
    } catch (err) {
        console.error(`WhatsApp message for booking #${row.orderId} failed:`, err.message);
        await row.update({
            status: attempts >= MAX_ATTEMPTS ? "failed" : "pending",
            attempts,
            error: String(err.message).slice(0, 300),
        });
    }
}

/** Admin pressed "Send again" on a message that was not sent. */
export async function resend(id) {
    const [changed] = await Notification.update(
        { status: "pending", attempts: 0, error: null, phone: notifyPhone() },
        { where: { id, status: ["failed", "off", "pending"] } },
    );
    if (!changed) return null;
    await deliver(id);
    return Notification.findByPk(id);
}

/** Sends messages again after a WhatsApp or network problem, or a server restart. */
export function startNotificationRetries() {
    const run = async () => {
        if (!whatsappReady()) return;
        try {
            await Notification.update(
                { status: "pending" },
                { where: { status: "sending", updated_at: { [Op.lt]: new Date(Date.now() - 5 * 60_000) } } },
            );
            const waiting = await Notification.findAll({ where: { status: "pending" }, attributes: ["id"], order: [["id", "ASC"]], limit: 20 });
            for (const { id } of waiting) await deliver(id);
        } catch (err) {
            console.error("Notification retry error:", err.message);
        }
    };
    setInterval(run, RETRY_EVERY_MS).unref();
}
