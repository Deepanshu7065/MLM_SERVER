import { DataTypes } from "sequelize";
import sequelize from "../DB/sequelize.js";

/** A browser where an admin turned on booking alerts. One admin can have several. */
export const AdminPushSubscription = sequelize.define("admin_push_subscriptions", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false }, // Users.id
    endpoint: { type: DataTypes.STRING(1000), allowNull: false },
    p256dh: { type: DataTypes.STRING(200), allowNull: false },
    auth: { type: DataTypes.STRING(100), allowNull: false },
}, {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    tableName: "admin_push_subscriptions",
    indexes: [{ unique: true, fields: ["endpoint"] }, { fields: ["user_id"] }],
});
