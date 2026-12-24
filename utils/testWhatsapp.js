/**
 * Sends the three booking messages (new, cancelled, completed) to one number, with sample details.
 * No booking, payment or database row is made. Needs WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID in .env.
 *
 *   npm run test:whatsapp -- 917065867460
 */
import "dotenv/config";
import { SAMPLES } from "./sampleBookingMessages.js";
import { sendBookingUpdate, whatsappReady } from "../src/service/whatsapp.js";

const phone = (process.argv[2] || "").replace(/\D/g, "");

if (!/^\d{11,15}$/.test(phone)) {
    console.error("Give the number with its country code, for example: npm run test:whatsapp -- 917065867460");
    process.exit(1);
}
if (!whatsappReady()) {
    console.error("Nothing sent. Add WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID to .env first.");
    process.exit(1);
}

for (const sample of SAMPLES) {
    try {
        await sendBookingUpdate(phone, sample);
        console.log(`Accepted by WhatsApp: ${sample.title}`);
    } catch (err) {
        console.error(`Not sent: ${sample.title}. ${err.message}`);
        process.exitCode = 1;
    }
}
