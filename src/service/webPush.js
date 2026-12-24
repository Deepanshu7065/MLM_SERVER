/**
 * Browser alerts for admins (Web Push).
 *
 * Needs in .env:
 *   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY   make them once with: npx web-push generate-vapid-keys
 *                                         New keys end every browser's subscription.
 *   VAPID_SUBJECT                         mailto: address or https: site that push services can contact
 */
import webpush from "web-push";
import { AdminPushSubscription, User } from "../Modal/index.js";

const env = (name) => (process.env[name] || "").trim();

export const vapidPublicKey = () => env("VAPID_PUBLIC_KEY");

export const pushReady = () => Boolean(env("VAPID_PUBLIC_KEY") && env("VAPID_PRIVATE_KEY") && env("VAPID_SUBJECT"));

/** The browser is no longer subscribed, or its owner is no longer an admin. */
export class PushGone extends Error {}

// The server posts to this address, so only the browsers' own push services are allowed.
const PUSH_HOSTS = [/^(fcm|android)\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/, /\.push\.apple\.com$/];

/** Returns { endpoint, p256dh, auth }, or null when it is not a usable browser subscription. */
export function readSubscription(body) {
    const { endpoint, keys } = body?.subscription ?? body ?? {};
    const isKey = (v, max) => typeof v === "string" && v.length <= max && /^[A-Za-z0-9_-]+=*$/.test(v);
    if (typeof endpoint !== "string" || endpoint.length > 1000 || !isKey(keys?.p256dh, 200) || !isKey(keys?.auth, 100)) return null;
    try {
        const url = new URL(endpoint);
        if (url.protocol !== "https:" || url.port || !PUSH_HOSTS.some((host) => host.test(url.hostname))) return null;
    } catch {
        return null;
    }
    return { endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

const activeSubscriptions = (where = {}) =>
    AdminPushSubscription.findAll({
        where,
        include: [{ model: User, as: "user", attributes: ["id"], where: { role: "admin" }, required: true }],
        order: [["id", "ASC"]],
    });

export const pushSubscriptionIds = async () => (await activeSubscriptions()).map((s) => s.id);

/**
 * Sends to one saved browser. Throws PushGone after removing a browser that unsubscribed.
 * Without VAPID keys it logs a warning, sends nothing and resolves to null.
 */
export async function sendPush(subscriptionId, d, orderId) {
    if (!pushReady()) {
        console.warn("Browser alert not sent: the VAPID keys are not set");
        return null;
    }
    const [sub] = await activeSubscriptions({ id: subscriptionId });
    if (!sub) throw new PushGone("This browser is no longer subscribed");

    const payload = JSON.stringify({
        title: `${d.title} ${d.booking}`.slice(0, 120),
        body: [d.services, d.customer, `${d.amount}, visit: ${d.visit}`].join("\n").slice(0, 600),
        url: orderId ? `/booking/${orderId}` : "/notifications",
        tag: `${orderId ?? "test"}-${d.title}`.slice(0, 100),
    });
    try {
        const res = await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            payload,
            {
                vapidDetails: { subject: env("VAPID_SUBJECT"), publicKey: env("VAPID_PUBLIC_KEY"), privateKey: env("VAPID_PRIVATE_KEY") },
                TTL: 24 * 60 * 60, // a phone that is off gets it within a day
                urgency: "high",
                timeout: 15_000,
            },
        );
        return String(res.statusCode);
    } catch (err) {
        if (err.statusCode === 404 || err.statusCode === 410) {
            await sub.destroy();
            throw new PushGone("This browser is no longer subscribed");
        }
        throw new Error(err.statusCode ? `The browser's push service answered ${err.statusCode}` : err.message);
    }
}
