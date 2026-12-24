import sequelize from "../DB/sequelize.js";
import { CartItem, CartRate, Order, OrderCourses, Payment } from "../Modal/index.js";
import { issueInvoices } from "./invoiceService.js";
import { notifyBooking } from "./notificationService.js";
import { processCommission } from "./commissionServices.js";

/** Our Cashfree order ids look like ORDER_<payments.id>_<timestamp>. */
export const paymentIdFromOrder = (cashfreeOrderId) =>
    Number(/^ORDER_(\d{1,9})_\d+$/.exec(String(cashfreeOrderId))?.[1]) || null;

/**
 * Marks a payment as paid and creates its order. Both the browser (/payment/verify) and the
 * Cashfree webhook call this, often at the same moment, so the payment row is locked:
 * whoever comes second gets the order that already exists.
 */
export async function completePayment(paymentId, cfPaymentId) {
    const { order, isNew } = await sequelize.transaction(async (transaction) => {
        const payment = await Payment.findByPk(paymentId, { transaction, lock: transaction.LOCK.UPDATE });
        if (!payment) return {};

        const existing = await Order.findOne({ where: { payment_id: payment.id }, transaction });
        // Done already, or cancelled by an admin: leave it alone.
        if (existing && existing.status !== "pending") return { order: existing, isNew: false };

        await payment.update(
            { status: "SUCCESS", payment_id: String(cfPaymentId), failure_reason: null },
            { transaction },
        );
        if (existing) {
            return { order: await existing.update({ status: "completed" }, { transaction }), isNew: true };
        }

        const courseIds = payment.courseIds || [];
        const created = await Order.create({
            userId: payment.userId,
            totalAmount: payment.total_amount,
            quantity: courseIds.length,
            status: "completed",
            payment_id: payment.id,
        }, { transaction });
        if (courseIds.length > 0) {
            await OrderCourses.bulkCreate(
                courseIds.map((courseId) => ({ orderId: created.orderId, courseId })),
                { transaction },
            );
            // Paid services leave the cart, so they are not paid for twice.
            const inCart = { userId: payment.userId, course_id: courseIds.map(Number) };
            await CartItem.destroy({ where: inCart, transaction });
            await CartRate.destroy({ where: inCart, transaction });
        }
        return { order: created, isNew: true };
    });

    if (isNew) {
        await issueInvoices();
        notifyBooking("booked", order.orderId);
        try {
            await processCommission(order.userId, order.orderId, order.totalAmount);
        } catch (err) {
            console.error("Commission Error:", err.message);
        }
    }
    return order ?? null;
}
