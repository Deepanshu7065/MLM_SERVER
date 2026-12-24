import { DataTypes } from "sequelize";
import sequelize from "../DB/sequelize.js";

/** The bill number of a paid order. Made once by invoiceService.js and never changed or used again. */
export const Invoice = sequelize.define("invoices", {
    orderId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false },
    invoice_no: { type: DataTypes.STRING(16), allowNull: false, unique: true }, // GST allows 16 characters
    financial_year: { type: DataTypes.STRING(5), allowNull: false }, // "26-27"
    serial: { type: DataTypes.INTEGER, allowNull: false },
}, {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
    tableName: "invoices",
    indexes: [{ unique: true, fields: ["financial_year", "serial"] }],
});
