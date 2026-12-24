/** The three booking messages with made-up details, for test:whatsapp and test:telegram. */
const details = {
    booking: "#TEST",
    customer: "Test Customer",
    services: "Full Home Deep Cleaning (2 BHK)",
    amount: "Rs 0 (test, no payment)",
    visit: "Not scheduled yet",
};

export const SAMPLES = ["New booking", "Booking cancelled by customer", "Booking completed"]
    .map((title) => ({ title: `[TEST] ${title}`, ...details }));
