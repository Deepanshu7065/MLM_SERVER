import { PaymentRate, ServiceRate } from "../Modal/Rate.modal.js";

const MAX_RATES = 20;
const MAX_PRICE = 10_000_000;

export class RateError extends Error {}

/** Adds to a Courses query so every service comes with its rates, in the admin's order. */
export const withRates = {
    model: ServiceRate,
    as: "rates",
    attributes: ["id", "label", "price"],
    separate: true,
    order: [["position", "ASC"], ["id", "ASC"]],
};

/**
 * Reads the `rates` form field, a JSON list of { id?, label, price }.
 * Returns null when the field was not sent, so the current rates stay as they are.
 */
export function readRates(value) {
    if (value === undefined) return null;
    let list;
    try {
        list = typeof value === "string" ? JSON.parse(value) : value;
    } catch {
        list = null;
    }
    if (!Array.isArray(list)) throw new RateError("Rates are not in the right format.");
    if (list.length === 1) throw new RateError("Add at least two rates, or use a single price.");
    if (list.length > MAX_RATES) throw new RateError(`A service can have up to ${MAX_RATES} rates.`);

    const seen = new Set();
    return list.map((r, position) => {
        const label = String(r?.label ?? "").trim();
        const price = Number(r?.price);
        if (!label || label.length > 60) throw new RateError("Give every rate a name of up to 60 characters.");
        if (!Number.isInteger(price) || price < 1 || price > MAX_PRICE) {
            throw new RateError(`Enter a price in whole rupees for "${label}".`);
        }
        if (seen.has(label.toLowerCase())) throw new RateError(`"${label}" is used for two rates.`);
        seen.add(label.toLowerCase());
        return { id: Number.isInteger(r?.id) ? r.id : null, label, price, position };
    });
}

export const lowestPrice = (rates) => Math.min(...rates.map((r) => r.price));

/** Existing rates keep their id, so carts that already use them stay valid. */
export async function saveRates(courseId, rates, transaction) {
    const current = await ServiceRate.findAll({ where: { course_id: courseId }, transaction });
    const kept = new Set();
    for (const { id, ...fields } of rates) {
        const existing = id && !kept.has(id) && current.find((r) => r.id === id);
        if (existing) {
            kept.add(id);
            await existing.update(fields, { transaction });
        } else {
            await ServiceRate.create({ ...fields, course_id: courseId }, { transaction });
        }
    }
    const removed = current.filter((r) => !kept.has(r.id)).map((r) => r.id);
    if (removed.length > 0) await ServiceRate.destroy({ where: { id: removed }, transaction });
}

/**
 * The price for one service. `rate` is null when the service has only one price.
 * Returns null when a rate must be chosen, or the chosen one no longer exists.
 */
export function priceFor(service, rateId) {
    const rates = service.rates ?? [];
    if (rates.length === 0) return { rate: null, price: Number(service.price) };
    const rate = rates.find((r) => r.id === Number(rateId));
    return rate ? { rate, price: rate.price } : null;
}

/**
 * Puts the paid price and rate name on the services of past payments.
 * `rows` is a list of [paymentId, services] where services are plain objects.
 */
export async function applyPaidRates(rows) {
    const ids = [...new Set(rows.map(([id]) => id).filter(Boolean))];
    if (ids.length === 0) return;
    const paid = new Map(
        (await PaymentRate.findAll({ where: { payment_id: ids }, raw: true }))
            .map((r) => [`${r.payment_id}:${r.course_id}`, r]),
    );
    for (const [paymentId, services] of rows) {
        for (const service of services ?? []) {
            const line = paid.get(`${paymentId}:${service.id}`);
            if (!line) continue; // paid before rates existed
            service.price = line.price;
            service.rate_label = line.label;
        }
    }
}

/** Orders as plain objects, with paid prices on `ordered_courses`. */
export async function ordersWithPaidRates(orders) {
    const plain = orders.map((o) => o.toJSON());
    await applyPaidRates(plain.map((o) => [o.payment_id, o.ordered_courses]));
    return plain;
}
