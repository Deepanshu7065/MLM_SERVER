import { DataTypes } from "sequelize";
import sequelize from "../DB/sequelize.js";

export const NOTIFICATION_EVENTS = ["booked", "completed", "cancelled", "test"];

/**
 * One booking event for the owner, listed on the admin Notifications page.
 * What was sent to each number is in notification_messages. The phone, status, attempts, error,
 * message_id and sent_at columns here are from when there was only one number.
 */
export const Notification = sequelize.define("notifications", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    event: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [NOTIFICATION_EVENTS] } },
    orderId: { type: DataTypes.INTEGER, allowNull: false }, // below zero for a test alert, which has no booking
    phone: { type: DataTypes.STRING(20), allowNull: false },
    details: { type: DataTypes.JSON, allowNull: false }, // title, booking, customer, services, amount, visit
    // off: WhatsApp was not set up. pending: waiting to be sent, or sent again.
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "pending" }, // pending | sending | sent | failed | off
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    error: DataTypes.STRING(300),
    message_id: DataTypes.STRING(200),
    sent_at: DataTypes.DATE,
    read_at: DataTypes.DATE,
}, {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    tableName: "notifications",
    // The browser and the Cashfree webhook can report the same payment, so one row per event.
    indexes: [{ unique: true, fields: ["orderId", "event"] }, { fields: ["status"] }],
});
