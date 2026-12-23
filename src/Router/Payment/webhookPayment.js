import { Router } from "express";
import Payment from "../../Modal/Payment.modal.js";
import { completePayment, paymentIdFromOrder } from "../../service/completePayment.js";
import { Cashfree } from "../../../config/cashfree.js";

const webhookPayment = Router();

// POST /payment-webhook, called by Cashfree. server.js gives this route the raw body,
// because the signature is computed over the exact bytes that were sent.
webhookPayment.post("/", async (req, res) => {
  let event;
  try {
    const rawBody = req.body.toString("utf8");
    Cashfree.PGVerifyWebhookSignature(
      req.headers["x-webhook-signature"],
      rawBody,
      req.headers["x-webhook-timestamp"]
    );
    event = JSON.parse(rawBody);
  } catch (err) {
    console.error("❌ Webhook signature verification failed:", err.message);
    return res.status(400).json({ error: "Invalid webhook signature" });
  }

  try {
    const paymentId = paymentIdFromOrder(event?.data?.order?.order_id);
    const paymentData = event?.data?.payment;

    if (paymentId && event.type === "PAYMENT_SUCCESS_WEBHOOK") {
      const order = await completePayment(paymentId, paymentData?.cf_payment_id);
      if (!order) console.error("Webhook: no payment record for", event.data.order.order_id);
    }

    if (paymentId && event.type === "PAYMENT_FAILED_WEBHOOK") {
      // One failed attempt can be followed by a paid one, and events can arrive out of order.
      await Payment.update(
        { status: "FAILED", failure_reason: String(paymentData?.payment_message || "Payment failed").slice(0, 255) },
        { where: { id: paymentId, status: "PENDING" } }
      );
    }

    res.status(200).json({ received: true });
  } catch (error) {
    // Not 200, so Cashfree sends it again.
    console.error("❌ Webhook Error:", error.message);
    res.status(500).json({ error: "Webhook failed" });
  }
});

export default webhookPayment;
