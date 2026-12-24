/**
 * Sends the three booking messages (new, cancelled, completed) on Telegram, with sample details.
 * No booking, payment or database row is made. Needs TELEGRAM_BOT_TOKEN in .env.
 *
 *   npm run test:telegram                 to every chat in TELEGRAM_CHAT_ID
 *   npm run test:telegram -- 123456789    to one chat
 */
import "dotenv/config";
import { SAMPLES } from "./sampleBookingMessages.js";
import { sendTelegramUpdate, telegramChats } from "../src/service/telegram.js";

const given = process.argv[2]?.trim();
const chats = given ? [given] : telegramChats();

if (given && !/^-?\d{1,16}$/.test(given)) {
    console.error("The chat id must be a number, for example: npm run test:telegram -- 123456789");
    process.exit(1);
}
if (!process.env.TELEGRAM_BOT_TOKEN?.trim() || !chats.length) {
    console.error("Nothing sent. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to .env first.");
    process.exit(1);
}

for (const chat of chats) {
    for (const sample of SAMPLES) {
        try {
            await sendTelegramUpdate(chat, sample);
            console.log(`Sent to ${chat}: ${sample.title}`);
        } catch (err) {
            console.error(`Not sent to ${chat}: ${sample.title}. ${err.message}`);
            process.exitCode = 1;
        }
    }
}
