import { Router } from "express";
import { authenticateToken } from "../../../middleware/authentication.js";
import { allowRoles } from "../../../middleware/roleMiddleware.js";
import { Notification, NotificationMessage } from "../../Modal/index.js";
import { BookingError } from "../../service/bookingService.js";
import { overallStatus, resend } from "../../service/notificationService.js";
import { anyChannelReady, channelStatus, recipientLabel, recipientReady } from "../../service/notificationChannels.js";
import { vapidPublicKey, pushReady } from "../../service/webPush.js";
import { notifyPhones, whatsappReady } from "../../service/whatsapp.js";
import { handle } from "../Booking/handle.js";
import push from "./pushRoutes.js";

const notifications = Router();

// The public half of the key pair. Null while browser alerts are not set up.
notifications.get("/vapid-public-key", (_req, res) => {
    res.json({ success: true, publicKey: pushReady() ? vapidPublicKey() : null });
});

notifications.use(authenticateToken, allowRoles("admin"));
notifications.use(push);

notifications.get("/", handle(async (_req, res) => {
    const [list, unread] = await Promise.all([
        Notification.findAll({
            attributes: ["id", "event", "orderId", "details", "read_at", "created_at"],
            include: [{ model: NotificationMessage, as: "messages", attributes: ["id", "phone", "status", "error"] }],
            order: [["id", "DESC"], [{ model: NotificationMessage, as: "messages" }, "id", "ASC"]],
            limit: 100,
        }),
        Notification.count({ where: { read_at: null } }),
    ]);
    res.json({
        success: true,
        notifications: list.map((n) => ({
            ...n.toJSON(),
            status: overallStatus(n.messages),
            error: n.messages.find((m) => m.error)?.error ?? null,
        })),
        unread,
        // "phones" and "whatsappReady" are for the site version from before Telegram.
        phones: notifyPhones(),
        whatsappReady: whatsappReady(),
        channels: channelStatus(),
    });
}));

notifications.post("/read", handle(async (_req, res) => {
    await Notification.update({ read_at: new Date() }, { where: { read_at: null } });
    res.json({ success: true });
}));

notifications.post("/:id/send", handle(async (req, res) => {
    if (!anyChannelReady()) throw new BookingError(409, "No message channel is set up on the server yet");
    const messages = /^\d{1,9}$/.test(req.params.id) ? await resend(Number(req.params.id)) : null;
    if (!messages) throw new BookingError(409, "This message was already sent");
    if (!messages.length) throw new BookingError(409, "No one is set up to get this message yet");
    const unsent = messages.filter((m) => m.status !== "sent");
    if (unsent.length) {
        throw new BookingError(502, `Not sent to ${unsent.map((m) => recipientLabel(m.phone)).join(", ")}: ${unsent[0].error ?? (recipientReady(unsent[0].phone) ? "still sending" : "not set up")}`);
    }
    res.json({ success: true });
}));

export default notifications;
