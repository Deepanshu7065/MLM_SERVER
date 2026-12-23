import { BookingError } from "../../service/bookingService.js";

/** Sends BookingError messages to the client; anything else is logged and hidden. */
export const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (err) {
        if (err instanceof BookingError) return res.status(err.status).json({ success: false, message: err.message });
        console.error("Booking error:", err);
        res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
    }
};
