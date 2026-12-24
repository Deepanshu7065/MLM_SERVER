/**
 * Sends the owner's booking messages with the WhatsApp Cloud API (Meta).
 *
 * Needs in .env:
 *   WHATSAPP_TOKEN             system user token with whatsapp_business_messaging
 *   WHATSAPP_PHONE_NUMBER_ID   id of the business number that sends. It must not be one of the NOTIFY_PHONE numbers.
 * Optional: NOTIFY_PHONE (one or more numbers with 91, separated by commas), WHATSAPP_TEMPLATE, WHATSAPP_TEMPLATE_LANG, WHATSAPP_API_VERSION
 *
 * WhatsApp only allows approved templates here. Create a Utility template named "booking_update",
 * language English (en), with this body:
 *
 *   DM Advance Tech: {{1}}.
 *   Booking: {{2}}
 *   Customer: {{3}}
 *   Service: {{4}}
 *   Amount: {{5}}
 *   Visit: {{6}}
 *   Open the admin panel for details.
 */
/** The owner's numbers. Every booking message goes to each of them. */
export const notifyPhones = () => {
    const phones = (process.env.NOTIFY_PHONE || "918285863367,917065867460").split(",").map((p) => p.replace(/\D/g, ""));
    return [...new Set(phones.filter(Boolean))];
};

export const whatsappReady = () => Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

const oneLine = (value) => String(value || "-").replace(/\s+/g, " ").trim().slice(0, 200);

/** Resolves to WhatsApp's message id, or throws with the reason. */
export async function sendBookingUpdate(phone, d) {
    const version = process.env.WHATSAPP_API_VERSION || "v26.0";
    const res = await fetch(`https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
        method: "POST",
        signal: AbortSignal.timeout(15_000),
        headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: phone,
            type: "template",
            template: {
                name: process.env.WHATSAPP_TEMPLATE || "booking_update",
                language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
                components: [{
                    type: "body",
                    parameters: [d.title, d.booking, d.customer, d.services, d.amount, d.visit]
                        .map((value) => ({ type: "text", text: oneLine(value) })),
                }],
            },
        }),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new Error(body?.error?.message || `WhatsApp answered ${res.status}`);
    return body?.messages?.[0]?.id ?? null;
}
