import { Router } from "express";
import Payment from "../../Modal/Payment.modal.js";
import Courses from "../../Modal/courses.modal.js";
import { authenticateToken } from "../../../middleware/authentication.js";
import { Cashfree } from "../../../config/cashfree.js";


const createPayment = Router();

createPayment.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const userId = req.user.userId;

    const courseIds = [...new Set((Array.isArray(req.body.courseIds) ? req.body.courseIds : []).map(String))];
    if (!phone || courseIds.length === 0 || !courseIds.every((id) => /^\d{1,9}$/.test(id))) {
      return res.status(400).json({ error: "Services and phone are required" });
    }

    // The amount always comes from our own prices, never from the browser.
    const services = await Courses.findAll({ where: { id: courseIds }, attributes: ["id", "price"] });
    if (services.length !== courseIds.length) {
      return res.status(409).json({ error: "A service in your cart is no longer available. Please update your cart." });
    }
    const total_amount = services.reduce((sum, s) => sum + Number(s.price), 0);
    if (!(total_amount > 0)) {
      return res.status(409).json({ error: "This booking cannot be paid online. Please contact us." });
    }
    // Never charge a different amount from the one the customer was shown.
    if (Number(req.body.total_amount) !== total_amount) {
      return res.status(409).json({ error: "The price has changed. Please refresh the page and check the new total." });
    }

    const paymentRecord = await Payment.create({
      userId,
      total_amount,
      courseIds,
      status: "PENDING",
    });

    const request = {
      order_amount: total_amount,
      order_currency: "INR",
      order_id: `ORDER_${paymentRecord.id}_${Date.now()}`,
      customer_details: {
        customer_id: userId.toString(),
        customer_name: name || "Customer",
        customer_email: email || "test@gmail.com",
        customer_phone: phone.toString(),
      },
      order_meta: {
        return_url: `https://dm-advancetech.com/payment-status?order_id={order_id}`,
        notify_url: process.env.CASHFREE_WEBHOOK_URL || "https://server.dm-advancetech.com/payment-webhook",
      },
    };

    const response = await Cashfree.PGCreateOrder(request);

    await paymentRecord.update({ payment_id: response.data.order_id });

    res.status(200).json({
      success: true,
      payment_session_id: response.data.payment_session_id,
      order_id: response.data.order_id,
      payment_db_id: paymentRecord.id,
    });
  } catch (error) {
    const errMsg = error.response?.data?.message || error.message;
    console.error("❌ Cashfree Error:", errMsg);
    res.status(500).json({ error: errMsg });
  }
});

export default createPayment;