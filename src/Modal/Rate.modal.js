import { DataTypes } from "sequelize";
import sequelize from "../DB/sequelize.js";

// All three are separate tables on purpose: sequelize.sync() creates missing tables,
// but it never adds columns to the ones that already exist in production.

/** The rates a customer can choose from. A service with none has only courses.price. */
export const ServiceRate = sequelize.define("service_rates", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    course_id: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING(60), allowNull: false },
    price: { type: DataTypes.INTEGER, allowNull: false }, // rupees, including GST
    position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
    timestamps: false,
    tableName: "service_rates",
    indexes: [{ fields: ["course_id"] }],
});

/** The rate chosen for a service that is in someone's cart. */
export const CartRate = sequelize.define("cart_rates", {
    userId: { type: DataTypes.STRING, primaryKey: true, field: "userId" },
    course_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false },
    rate_id: { type: DataTypes.INTEGER, allowNull: false },
}, { timestamps: false, tableName: "cart_rates" });

/** What each service cost at checkout, so later price changes never alter old bookings. */
export const PaymentRate = sequelize.define("payment_rates", {
    payment_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false },
    course_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false },
    label: DataTypes.STRING(60),
    price: { type: DataTypes.INTEGER, allowNull: false },
}, { timestamps: false, tableName: "payment_rates" });
