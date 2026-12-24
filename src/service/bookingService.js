import sequelize from "../DB/sequelize.js";
import { Order, User, Payment, Courses, Invoice, Booking, BookingEvent, BookingPhoto } from "../Modal/index.js";
import { applyPaidRates } from "./rateService.js";

export class BookingError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Orders before this were for courses. They keep their payment and invoice, but cannot be scheduled.
const BOOKINGS_START = new Date(process.env.BOOKINGS_START || "2026-12-23T13:11:00+05:30");
const isOldOrder = (order) => new Date(order.created_at) < BOOKINGS_START;

const SLOTS = ["09:00-11:00", "11:00-13:00", "14:00-16:00", "16:00-18:00"];
const MAX_DAYS_AHEAD = 60;

/** YYYY-MM-DD in India, whatever timezone the server runs in. */
const indiaDay = (offset = 0) =>
    new Date(Date.now() + offset * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const text = (value) => (typeof value === "string" ? value.trim() : "");

export function readDateAndSlot(body, minDay) {
    const date = text(body?.date);
    const slot = text(body?.slot);
    const parsed = new Date(`${date}T00:00:00Z`);
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
    if (!valid) throw new BookingError(400, "Choose a valid date");
    if (date < indiaDay(minDay) || date > indiaDay(MAX_DAYS_AHEAD)) {
        throw new BookingError(400, `Choose a date within the next ${MAX_DAYS_AHEAD} days`);
    }
    if (parsed.getUTCDay() === 0) throw new BookingError(400, "We are closed on Sundays. Please choose another day.");
    if (!SLOTS.includes(slot)) throw new BookingError(400, "Choose an arrival time");
    return { visit_date: date, visit_slot: slot };
}

export function readVisit(body) {
    const visit = readDateAndSlot(body, 1);
    const address = text(body.address);
    const phone = text(body.phone);
    const notes = text(body.notes);
    if (address.length < 10 || address.length > 400) throw new BookingError(400, "Enter the full address");
    if (!/^[0-9+ ]{10,16}$/.test(phone)) throw new BookingError(400, "Enter a valid phone number");
    if (notes.length > 300) throw new BookingError(400, "Notes must be under 300 characters");
    return { ...visit, address, phone, notes: notes || null };
}

const include = (detail) => [
    { model: User, as: "user", attributes: ["userId", "name", "email", "phone"] },
    { model: Payment, as: "payment", attributes: ["payment_method", "payment_id"] },
    { model: Invoice, as: "invoice", attributes: ["invoice_no"] },
    { model: Courses, as: "ordered_courses", through: { attributes: [] } },
    {
        model: Booking,
        as: "booking",
        include: [
            { model: User, as: "employee", attributes: ["userId", "name", "phone"] },
            ...(detail
                ? [
                    { model: BookingEvent, as: "events", separate: true, order: [["id", "ASC"]] },
                    { model: BookingPhoto, as: "photos", separate: true, order: [["id", "ASC"]] },
                ]
                : []),
        ],
    },
];

const statusOf = (order, booking) =>
    isOldOrder(order) ? "closed" : order.status === "cancelled" ? "cancelled" : booking?.status ?? "needs_schedule";

/** Presents orders with the rate and price that were paid, not today's price. */
async function presentAll(orders, viewer) {
    const services = orders.map((o) => o.ordered_courses.map((s) => s.toJSON()));
    await applyPaidRates(orders.map((o, i) => [o.payment_id, services[i]]));
    return orders.map((o, i) => present(o, services[i], viewer));
}

/** Employees get what the job needs: no prices, payment details or customer email. */
function present(order, orderedServices, viewer) {
    const b = order.booking;
    const forEmployee = viewer.role === "employee" && order.userId !== viewer.userId;
    const services = orderedServices.map((s) => ({
        id: s.id,
        course_name: s.course_name,
        description: s.description,
        image: s.image,
        duration: s.duration,
        lesson: s.lesson,
        category_id: s.category_id,
        rate_label: s.rate_label ?? null,
        ...(forEmployee ? {} : { price: s.price }),
    }));
    const shared = {
        orderId: order.orderId,
        status: statusOf(order, b),
        paymentStatus: order.status,
        created_at: order.created_at,
        services,
        customer: { userId: order.userId, name: order.user?.name ?? "" },
        visit: b?.visit_date
            ? { date: b.visit_date, slot: b.visit_slot, address: b.address, phone: b.phone, notes: b.notes ?? "" }
            : null,
        employee: b?.employee ?? null,
        events: [
            { status: "needs_schedule", at: order.created_at },
            ...(b?.events ?? []).map((e) => ({ status: e.status, at: e.created_at })),
        ],
        photos: (b?.photos ?? []).map((p) => ({ id: String(p.id), kind: p.kind, url: p.url, at: p.created_at })),
    };
    if (forEmployee) return shared;
    return {
        ...shared,
        totalAmount: order.totalAmount,
        payment: order.payment,
        invoice_no: order.invoice?.invoice_no ?? null,
        customer: { ...shared.customer, email: order.user?.email, phone: order.user?.phone },
        order: {
            orderId: order.orderId,
            invoice_no: order.invoice?.invoice_no ?? null,
            created_at: order.created_at,
            status: order.status,
            totalAmount: order.totalAmount,
            ordered_courses: services,
            user: order.user,
        },
    };
}

export async function listBookings(viewer, scope) {
    if (!["mine", "assigned", "all"].includes(scope)) throw new BookingError(400, "Unknown list");
    const needsRole = { assigned: "employee", all: "admin" }[scope];
    if (needsRole && viewer.role !== needsRole) throw new BookingError(403, "Access denied");

    const where = {
        mine: { userId: viewer.userId },
        assigned: { "$booking.employeeUserId$": viewer.userId },
        all: {},
    }[scope];
    const orders = await Order.findAll({ where, include: include(false), order: [["created_at", "DESC"]] });
    return presentAll(orders, viewer);
}

const parseId = (value) => {
    if (!/^\d{1,9}$/.test(String(value))) throw new BookingError(404, "Booking not found");
    return Number(value);
};

const canView = (viewer, order, booking) =>
    viewer.role === "admin" ||
    order.userId === viewer.userId ||
    (viewer.role === "employee" && booking?.employeeUserId === viewer.userId);

export async function getBooking(viewer, id) {
    const order = await Order.findByPk(parseId(id), { include: include(true) });
    // 404 for other people's bookings too, so order numbers cannot be probed.
    if (!order || !canView(viewer, order, order.booking)) throw new BookingError(404, "Booking not found");
    return (await presentAll([order], viewer))[0];
}

/**
 * Runs `work` with the order row locked, so two people cannot change one booking at once.
 * `as` is who the caller must be for this booking: "owner", "assignee" or "admin".
 */
export function changeBooking(viewer, id, as, work) {
    const orderId = parseId(id);
    return sequelize.transaction(async (transaction) => {
        const order = await Order.findByPk(orderId, { transaction, lock: transaction.LOCK.UPDATE });
        const booking = order && ((await Booking.findByPk(orderId, { transaction })) ?? Booking.build({ orderId }));
        const allowed = order && {
            owner: order.userId === viewer.userId,
            assignee: viewer.role === "employee" && booking.employeeUserId === viewer.userId,
            admin: viewer.role === "admin",
        }[as];
        if (!allowed) throw new BookingError(404, "Booking not found");
        if (isOldOrder(order)) throw new BookingError(409, "Visits cannot be booked for this old order");
        if (order.status !== "completed") throw new BookingError(409, "This booking is not paid");

        const moveTo = async (status, fields = {}) => {
            const changed = booking.status !== status || status === "requested";
            await booking.set({ ...fields, status }).save({ transaction });
            if (changed) await BookingEvent.create({ orderId, status, byUserId: viewer.userId }, { transaction });
        };
        return work({ booking, moveTo, transaction });
    });
}
