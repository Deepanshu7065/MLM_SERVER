import { Router } from "express";
import { AdminPushSubscription, Notification, NotificationMessage } from "../../Modal/index.js";
import { BookingError } from "../../service/bookingService.js";
import { PushGone, pushReady, readSubscription, sendPush } from "../../service/webPush.js";
import { handle } from "../Booking/handle.js";

/** Browser alerts. Mounted in notifications.js after its admin check. */
const push = Router();

// A browser belongs to the admin who turned it on last.
push.post("/subscribe", handle(async (req, res) => {
    if (!pushReady()) throw new BookingError(409, "Browser alerts are not set up on the server yet");
    const subscription = readSubscription(req.body);
    if (!subscription) throw new BookingError(400, "This browser's subscription is not valid");
    await AdminPushSubscription.upsert({ ...subscription, user_id: req.user.id }, { conflictFields: ["endpoint"] });
    res.json({ success: true });
}));

push.post("/unsubscribe", handle(async (req, res) => {
    const endpoint = String(req.body?.endpoint ?? "");
    await AdminPushSubscription.destroy({ where: { endpoint, user_id: req.user.id } });
    res.json({ success: true });
}));

push.post("/test", handle(async (req, res) => {
    if (!pushReady()) throw new BookingError(409, "Browser alerts are not set up on the server yet");
    const endpoint = String(req.body?.endpoint ?? "");
    const mine = await AdminPushSubscription.findOne({ where: { endpoint, user_id: req.user.id } });
    if (!mine) throw new BookingError(404, "Turn on alerts in this browser first");
    const details = {
        title: "[TEST] New booking", booking: "#TEST", customer: "Test Customer",
        services: "Full Home Deep Cleaning (2 BHK)", amount: "Rs 0", visit: "Not scheduled yet",
    };
    try {
        await sendPush(mine.id, details);
    } catch (err) {
        if (err instanceof PushGone) throw new BookingError(410, "This browser's subscription has ended. Turn alerts off and on again.");
        throw new BookingError(502, err.message);
    }
    // Kept in the history like every other alert. The time makes the number unique, and below zero it is never a booking.
    const orderId = -Math.floor(Date.now() / 1000);
    const [row, isNew] = await Notification.findOrCreate({
        where: { orderId, event: "test" },
        defaults: { phone: "-", details, status: "sent", read_at: new Date() },
    });
    if (isNew) await NotificationMessage.create({ notificationId: row.id, phone: `push:${mine.id}`, status: "sent", attempts: 1, sent_at: new Date() });
    res.json({ success: true });
}));

export default push;
