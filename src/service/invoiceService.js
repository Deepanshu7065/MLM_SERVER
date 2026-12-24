import { QueryTypes } from "sequelize";
import sequelize from "../DB/sequelize.js";
import { Invoice } from "../Modal/index.js";

const LOCK = 20260401; // any fixed number, only used here

/** "26-27" for April 2026 to March 2027, by the date in India. */
const financialYear = (date) => {
    const [year, month] = new Date(date).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).split("-").map(Number);
    const start = month >= 4 ? year : year - 1;
    return [start, start + 1].map((y) => String(y).slice(-2)).join("-");
};

/**
 * Gives every paid order without a bill number the next one, for example DM/26-27/0001.
 * One caller at a time, so numbers have no gaps and no repeats. It never throws: a payment must
 * not fail because of this, and an order that was missed gets its number on the next call.
 */
export async function issueInvoices() {
    try {
        await sequelize.transaction(async (transaction) => {
            await sequelize.query(`SELECT pg_advisory_xact_lock(${LOCK})`, { transaction });
            const orders = await sequelize.query(
                `SELECT o."orderId", o.created_at FROM orders o
                 LEFT JOIN invoices i ON i."orderId" = o."orderId"
                 WHERE o.status = 'completed' AND i."orderId" IS NULL ORDER BY o."orderId"`,
                { transaction, type: QueryTypes.SELECT },
            );
            const last = {};
            const rows = [];
            for (const order of orders) {
                const year = financialYear(order.created_at);
                last[year] ??= (await Invoice.max("serial", { where: { financial_year: year }, transaction })) || 0;
                const serial = ++last[year];
                rows.push({ orderId: order.orderId, financial_year: year, serial, invoice_no: `DM/${year}/${String(serial).padStart(4, "0")}` });
            }
            if (rows.length) await Invoice.bulkCreate(rows, { transaction });
        });
    } catch (err) {
        console.error("Invoice number error:", err.message);
    }
}
