/**
 * Sends the owner's booking messages with a Telegram bot.
 *
 * Needs in .env:
 *   TELEGRAM_BOT_TOKEN   from @BotFather
 *   TELEGRAM_CHAT_ID     one or more chat ids, separated by commas. A group id starts with "-".
 *                        Each person must open the bot and press Start once.
 */
const token = () => (process.env.TELEGRAM_BOT_TOKEN || "").trim();

export const telegramChats = () =>
    [...new Set((process.env.TELEGRAM_CHAT_ID || "").split(",").map((id) => id.trim()).filter((id) => /^-?\d{1,16}$/.test(id)))];

export const telegramReady = () => Boolean(token() && telegramChats().length);

const oneLine = (value) => String(value || "-").replace(/\s+/g, " ").trim().slice(0, 200);

const HINTS = {
    401: "Telegram did not accept TELEGRAM_BOT_TOKEN",
    404: "Telegram did not accept TELEGRAM_BOT_TOKEN",
};

/**
 * Same details as the WhatsApp message. Resolves to Telegram's message id, or throws with the reason.
 * Without a bot token it logs a warning, sends nothing and resolves to null.
 */
export async function sendTelegramUpdate(chatId, d) {
    if (!token()) {
        console.warn("Telegram message not sent: TELEGRAM_BOT_TOKEN is not set");
        return null;
    }
    const title = oneLine(d.title);
    // Plain text with the first line marked bold, so names with * or _ need no escaping.
    const text = [
        title,
        `Booking: ${oneLine(d.booking)}`,
        `Customer: ${oneLine(d.customer)}`,
        `Service: ${oneLine(d.services)}`,
        `Amount: ${oneLine(d.amount)}`,
        `Visit: ${oneLine(d.visit)}`,
    ].join("\n");

    let res;
    try {
        res = await fetch(`https://api.telegram.org/bot${token()}/sendMessage`, {
            method: "POST",
            signal: AbortSignal.timeout(15_000),
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                chat_id: chatId,
                text,
                entities: [{ type: "bold", offset: 0, length: title.length }],
                link_preview_options: { is_disabled: true },
            }),
        });
    } catch (err) {
        // The address holds the token, and this text is saved and shown to admins.
        throw new Error(String(err.message).replaceAll(token(), "***"));
    }
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.ok) throw new Error(HINTS[res.status] || body?.description || `Telegram answered ${res.status}`);
    return String(body.result?.message_id ?? "");
}
