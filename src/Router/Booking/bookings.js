import { Router } from "express";
import { authenticateToken } from "../../../middleware/authentication.js";
import { allowRoles } from "../../../middleware/roleMiddleware.js";
import { deleteWorkPhoto, receiveWorkPhoto, saveWorkPhoto } from "../../../middleware/uploadWorkPhoto.js";
import { BookingPhoto, User } from "../../Modal/index.js";
import {
    BookingError, changeBooking, getBooking, listBookings, readDateAndSlot, readVisit,
} from "../../service/bookingService.js";
import { notifyBooking } from "../../service/notificationService.js";
import { handle } from "./handle.js";

const bookings = Router();
bookings.use(authenticateToken);

const MAX_PHOTOS_PER_KIND = 5;

// GET /bookings?scope=mine|assigned|all
bookings.get("/", handle(async (req, res) => {
    res.json({ success: true, bookings: await listBookings(req.user, req.query.scope ?? "mine") });
}));

bookings.get("/:orderId", handle(async (req, res) => {
    res.json({ success: true, booking: await getBooking(req.user, req.params.orderId) });
}));

// Customer asks for a time, or changes it. The admin then confirms again.
bookings.put("/:orderId/visit", handle(async (req, res) => {
    const visit = readVisit(req.body);
    await changeBooking(req.user, req.params.orderId, "owner", async ({ booking, moveTo }) => {
        if (!["needs_schedule", "requested", "confirmed"].includes(booking.status)) {
            throw new BookingError(409, "The visit can no longer be changed");
        }
        await moveTo("requested", { ...visit, employeeUserId: null });
    });
    res.json({ success: true });
}));

// Customer cancels before the employee sets out. Refunds are handled by the admin.
bookings.put("/:orderId/cancel", handle(async (req, res) => {
    await changeBooking(req.user, req.params.orderId, "owner", async ({ booking, moveTo }) => {
        if (!["needs_schedule", "requested", "confirmed"].includes(booking.status)) {
            throw new BookingError(409, "This booking can no longer be cancelled here. Please call us.");
        }
        await moveTo("cancelled");
    });
    notifyBooking("cancelled", Number(req.params.orderId), "customer");
    res.json({ success: true });
}));

// Admin confirms the time and assigns an employee.
bookings.put("/:orderId/confirm", allowRoles("admin"), handle(async (req, res) => {
    const when = readDateAndSlot(req.body, 0);
    await changeBooking(req.user, req.params.orderId, "admin", async ({ booking, moveTo, transaction }) => {
        if (!["requested", "confirmed"].includes(booking.status)) {
            throw new BookingError(409, "This booking cannot be confirmed now");
        }
        const employee = await User.findOne({
            where: { userId: String(req.body.employeeId ?? ""), role: "employee" },
            transaction,
            lock: transaction.LOCK.SHARE,
        });
        if (!employee) throw new BookingError(400, "Choose an employee");
        await moveTo("confirmed", { ...when, employeeUserId: employee.userId });
    });
    res.json({ success: true });
}));

const NEXT = {
    on_the_way: { from: "confirmed" },
    in_progress: { from: "on_the_way", photo: "before" },
    completed: { from: "in_progress", photo: "after" },
};

// Employee moves the job forward one step at a time; admin may only cancel.
bookings.patch("/:orderId/status", allowRoles("admin", "employee"), handle(async (req, res) => {
    const status = String(req.body?.status ?? "");
    const isAdmin = req.user.role === "admin";
    const step = Object.hasOwn(NEXT, status) ? NEXT[status] : null;
    if (isAdmin ? status !== "cancelled" : !step) throw new BookingError(400, "That status is not allowed");

    await changeBooking(req.user, req.params.orderId, isAdmin ? "admin" : "assignee", async ({ booking, moveTo, transaction }) => {
        if (isAdmin) {
            if (["completed", "cancelled"].includes(booking.status)) throw new BookingError(409, "This booking is already closed");
        } else {
            if (booking.status !== step.from) throw new BookingError(409, "The booking has changed. Refresh and try again.");
            if (step.photo && !(await BookingPhoto.count({ where: { orderId: booking.orderId, kind: step.photo }, transaction }))) {
                throw new BookingError(409, `Add ${step.photo === "after" ? "an after" : "a before"} photo first`);
            }
        }
        await moveTo(status);
    });
    if (status === "completed") notifyBooking("completed", Number(req.params.orderId));
    if (status === "cancelled") notifyBooking("cancelled", Number(req.params.orderId), "admin");
    res.json({ success: true });
}));

const checkCanAddPhoto = async (booking, kind, transaction) => {
    const allowed = kind === "before" ? ["on_the_way", "in_progress"] : ["in_progress"];
    if (!allowed.includes(booking.status)) throw new BookingError(409, `You cannot add ${kind} photos now`);
    const count = await BookingPhoto.count({ where: { orderId: booking.orderId, kind }, transaction });
    if (count >= MAX_PHOTOS_PER_KIND) throw new BookingError(409, `You can add up to ${MAX_PHOTOS_PER_KIND} ${kind} photos`);
};

bookings.post("/:orderId/photos", allowRoles("employee"), receiveWorkPhoto, handle(async (req, res) => {
    const { kind } = req.body;
    if (!["before", "after"].includes(kind)) throw new BookingError(400, "Choose before or after");
    const change = (work) => changeBooking(req.user, req.params.orderId, "assignee", work);

    // Checked before uploading, and again when saving because the upload takes time.
    await change(({ booking, transaction }) => checkCanAddPhoto(booking, kind, transaction));
    const saved = await saveWorkPhoto(req.file.buffer);
    try {
        await change(async ({ booking, transaction }) => {
            await checkCanAddPhoto(booking, kind, transaction);
            await BookingPhoto.create({
                orderId: booking.orderId, kind, url: saved.secure_url, public_id: saved.public_id, byUserId: req.user.userId,
            }, { transaction });
        });
    } catch (err) {
        await deleteWorkPhoto(saved.public_id).catch(() => {});
        throw err;
    }
    res.status(201).json({ success: true });
}));

bookings.delete("/:orderId/photos/:photoId", allowRoles("employee"), handle(async (req, res) => {
    if (!/^\d{1,9}$/.test(req.params.photoId)) throw new BookingError(404, "Photo not found");
    const publicId = await changeBooking(req.user, req.params.orderId, "assignee", async ({ booking, transaction }) => {
        if (!["on_the_way", "in_progress"].includes(booking.status)) throw new BookingError(409, "Photos can no longer be changed");
        const photo = await BookingPhoto.findOne({ where: { id: req.params.photoId, orderId: booking.orderId }, transaction });
        if (!photo) throw new BookingError(404, "Photo not found");
        await photo.destroy({ transaction });
        return photo.public_id;
    });
    await deleteWorkPhoto(publicId).catch((err) => console.error("Work photo cleanup failed:", err.message));
    res.json({ success: true });
}));

export default bookings;
