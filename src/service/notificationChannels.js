/**
 * Where booking messages go: NOTIFICATION_CHANNEL = telegram, whatsapp or push, or several with commas.
 * "both" is whatsapp,telegram and "all" is all three.
 * When it is not set: WhatsApp if its keys are there, otherwise Telegram, and also push if its keys are there.
 *
 * A recipient is kept in notification_messages.phone: a WhatsApp number, "tg:" and a Telegram chat id,
 * or "push:" and an admin_push_subscriptions id.
 */
import { Op } from "sequelize";
import { notifyPhones, sendBookingUpdate, whatsappReady } from "./whatsapp.js";
import { sendTelegramUpdate, telegramChats, telegramReady } from "./telegram.js";
import { pushReady, pushSubscriptionIds, sendPush } from "./webPush.js";

const TELEGRAM = "tg:";
const PUSH = "push:";

const CHANNELS = {
    whatsapp: { label: "WhatsApp", ready: whatsappReady, keys: "WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID" },
    telegram: { label: "Telegram", ready: telegramReady, keys: "TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID" },
    push: { label: "Browser alerts", ready: pushReady, keys: "VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT" },
};

export function channels() {
    const value = (process.env.NOTIFICATION_CHANNEL || "").toLowerCase();
    const chosen = value.replace("both", "whatsapp,telegram").replace("all", "whatsapp,telegram,push").split(",").map((c) => c.trim());
    const known = Object.keys(CHANNELS).filter((c) => chosen.includes(c));
    if (known.length) return known;
    return [whatsappReady() ? "whatsapp" : "telegram", ...(pushReady() ? ["push"] : [])];
}

export const channelOf = (recipient) =>
    recipient.startsWith(TELEGRAM) ? "telegram" : recipient.startsWith(PUSH) ? "push" : "whatsapp";

export const recipientLabel = (recipient) => {
    const channel = channelOf(recipient);
    return channel === "whatsapp" ? `+${recipient}` : CHANNELS[channel].label;
};

export const recipientReady = (recipient) => CHANNELS[channelOf(recipient)].ready();

export const channelStatus = () => channels().map((name) => ({ name, ready: CHANNELS[name].ready() }));

export const anyChannelReady = () => channelStatus().some((c) => c.ready);

/** Can be empty: push alone, before any admin turned it on. */
export async function recipients() {
    const list = [];
    for (const channel of channels()) {
        if (channel === "whatsapp") list.push(...notifyPhones());
        // "tg:" alone stands for a chat that is not set up yet, so the admin page can show it.
        if (channel === "telegram") list.push(...(telegramReady() ? telegramChats().map((id) => TELEGRAM + id) : [TELEGRAM]));
        if (channel === "push" && pushReady()) list.push(...(await pushSubscriptionIds()).map((id) => PUSH + id));
    }
    return list;
}

export function sendTo(recipient, details, orderId) {
    const channel = channelOf(recipient);
    if (channel === "telegram") return sendTelegramUpdate(recipient.slice(TELEGRAM.length), details);
    if (channel === "push") return sendPush(Number(recipient.slice(PUSH.length)), details, orderId);
    return sendBookingUpdate(recipient, details);
}

/** Condition for the messages whose channel can send now, or null when none can. */
export function sendableWhere() {
    const any = [];
    if (telegramReady()) any.push({ phone: { [Op.startsWith]: TELEGRAM } });
    if (pushReady()) any.push({ phone: { [Op.startsWith]: PUSH } });
    if (whatsappReady()) any.push({ phone: { [Op.notLike]: "%:%" } });
    return any.length ? { [Op.or]: any } : null;
}

export function warnIfNotReady() {
    for (const name of channels()) {
        const { label, ready, keys } = CHANNELS[name];
        if (!ready()) console.warn(`${label} booking messages are off: set ${keys} in .env`);
    }
}
