import { DataTypes } from "sequelize";
import sequelize from "../DB/sequelize.js";

export const BOOKING_STATUSES = [
    "needs_schedule", // paid, no visit time yet
    "requested",
    "confirmed",
    "on_the_way",
    "in_progress",
    "completed",
    "cancelled",
];

const status = {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: { isIn: [BOOKING_STATUSES] },
};

// One row per order. An order with no row here has simply not been scheduled yet.
// orders.status only says whether the payment went through; the work status lives here.
export const Booking = sequelize.define("bookings", {
    orderId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false },
    status: { ...status, defaultValue: "needs_schedule" },
    visit_date: DataTypes.DATEONLY,
    visit_slot: DataTypes.STRING(11),
    address: DataTypes.STRING(400),
    phone: DataTypes.STRING(20),
    notes: DataTypes.STRING(300),
    employeeUserId: { type: DataTypes.STRING, field: "employeeUserId" },
}, {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    tableName: "bookings",
    indexes: [{ fields: ["employeeUserId"] }],
});

export const BookingEvent = sequelize.define("booking_events", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    orderId: { type: DataTypes.INTEGER, allowNull: false },
    status,
    byUserId: { type: DataTypes.STRING, allowNull: false, field: "byUserId" },
}, {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
    tableName: "booking_events",
    indexes: [{ fields: ["orderId"] }],
});

export const BookingPhoto = sequelize.define("booking_photos", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    orderId: { type: DataTypes.INTEGER, allowNull: false },
    kind: { type: DataTypes.STRING(10), allowNull: false, validate: { isIn: [["before", "after"]] } },
    url: { type: DataTypes.STRING(500), allowNull: false },
    public_id: { type: DataTypes.STRING, allowNull: false },
    byUserId: { type: DataTypes.STRING, allowNull: false, field: "byUserId" },
}, {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
    tableName: "booking_photos",
    indexes: [{ fields: ["orderId"] }],
});
