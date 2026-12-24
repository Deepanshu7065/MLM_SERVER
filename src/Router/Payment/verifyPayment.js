import { Router } from "express";
import Payment from "../../Modal/Payment.modal.js";
import { authenticateToken } from "../../../middleware/authentication.js";
import { completePayment, paymentIdFromOrder } from "../../service/completePayment.js";
import { Invoice } from "../../Modal/Invoice.modal.js";
import { Cashfree } from "../../../config/cashfree.js";

const verifyPayment = Router();

verifyPayment.post("/", authenticateToken, async (req, res) => {
  try {
    const { order_id, payment_db_id } = req.body;

    // The Cashfree order must be the one checkout created for this customer's payment.
    // Otherwise a cheap payment could be used to confirm an expensive booking.
    const payment = await Payment.findByPk(payment_db_id);
    if (
      !payment ||
      payment.userId !== req.user.userId ||
      paymentIdFromOrder(order_id) !== payment.id
    ) {
      return res.status(404).json({ error: "Record not found" });
    }

    // Cashfree se payments fetch karo
    const response = await Cashfree.PGOrderFetchPayments(order_id);
    const paymentData = response.data.find(
      (p) => p.payment_status === "SUCCESS"
    );

    if (!paymentData) {
      return res
        .status(400)
        .json({ success: false, message: "Payment not completed" });
    }

    const order = await completePayment(payment.id, paymentData.cf_payment_id);

    // ✅ orderId response mein bhejo — invoice fetch ke liye
    res.json({
      success: true,
      message: "Order placed successfully",
      order_id: order.orderId,
      invoice_no: (await Invoice.findByPk(order.orderId))?.invoice_no ?? null,
    });

  } catch (error) {
    const errMsg = error.response?.data?.message || error.message;
    console.error("❌ Verify Payment Error:", errMsg);
    res.status(500).json({ error: errMsg });
  }
});

export default verifyPayment;