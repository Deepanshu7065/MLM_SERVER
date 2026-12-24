import { DataTypes } from "sequelize";
import sequelize from "../DB/sequelize.js";

/** One message: a notification sent to one WhatsApp number, Telegram chat or browser. */
export const NotificationMessage = sequelize.define("notification_messages", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    notificationId: { type: DataTypes.INTEGER, allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false }, // see service/notificationChannels.js
    // off: that channel was not set up. pending: waiting to be sent, or sent again.
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "pending" }, // pending | sending | sent | failed | off
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    error: DataTypes.STRING(300),
    message_id: DataTypes.STRING(200),
    sent_at: DataTypes.DATE,
}, {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    tableName: "notification_messages",
    indexes: [{ unique: true, fields: ["notificationId", "phone"] }, { fields: ["status"] }],
});
