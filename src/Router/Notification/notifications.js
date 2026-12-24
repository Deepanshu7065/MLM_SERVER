import { Router } from "express";
import { authenticateToken } from "../../../middleware/authentication.js";
import { allowRoles } from "../../../middleware/roleMiddleware.js";
import { Notification } from "../../Modal/index.js";
import { BookingError } from "../../service/bookingService.js";
import { resend } from "../../service/notificationService.js";
import { notifyPhone, whatsappReady } from "../../service/whatsapp.js";
import { handle } from "../Booking/handle.js";

const notifications = Router();
notifications.use(authenticateToken, allowRoles("admin"));

notifications.get("/", handle(async (_req, res) => {
    const [list, unread] = await Promise.all([
        Notification.findAll({ order: [["id", "DESC"]], limit: 100 }),
        Notification.count({ where: { read_at: null } }),
    ]);
    res.json({ success: true, notifications: list, unread, phone: notifyPhone(), whatsappReady: whatsappReady() });
}));

notifications.post("/read", handle(async (_req, res) => {
    await Notification.update({ read_at: new Date() }, { where: { read_at: null } });
    res.json({ success: true });
}));

notifications.post("/:id/send", handle(async (req, res) => {
    if (!whatsappReady()) throw new BookingError(409, "WhatsApp is not set up on the server yet");
    const row = /^\d{1,9}$/.test(req.params.id) ? await resend(Number(req.params.id)) : null;
    if (!row) throw new BookingError(409, "This message was already sent");
    if (row.status !== "sent") throw new BookingError(502, `WhatsApp did not accept it: ${row.error}`);
    res.json({ success: true });
}));

export default notifications;
