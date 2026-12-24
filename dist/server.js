// src/server.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import compression from "compression";

// src/Modal/Cart.modal.js
import { DataTypes as DataTypes3 } from "sequelize";

// src/DB/sequelize.js
import { Sequelize } from "sequelize";
var sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  },
  protocol: "postgres",
  native: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 3e4,
    idle: 1e4
  }
});
var sequelize_default = sequelize;

// src/Modal/courses.modal.js
import { DataTypes as DataTypes2 } from "sequelize";

// src/Modal/User.modal.js
import { DataTypes } from "sequelize";
var User = sequelize_default.define("users", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  role: {
    type: DataTypes.ENUM("user", "admin", "employee"),
    defaultValue: "user"
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  referalCode: {
    type: DataTypes.STRING,
    unique: true,
    field: "referalCode"
    // Added explicit field mapping
  },
  parent_code: {
    type: DataTypes.STRING,
    allowNull: true,
    field: "parent_code"
    // Added explicit field mapping
  },
  ref_by_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: "ref_by_id"
    // Added explicit field mapping
  },
  userId: {
    type: DataTypes.STRING,
    unique: true,
    field: "userId"
    // This was already there
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "Users",
  freezeTableName: true
  // Added to prevent Sequelize from pluralizing
});
var User_modal_default = User;

// src/Modal/courses.modal.js
var Courses = sequelize_default.define("courses", {
  id: {
    type: DataTypes2.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  course_name: {
    type: DataTypes2.STRING,
    allowNull: false
  },
  lesson: {
    type: DataTypes2.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  description: {
    type: DataTypes2.STRING,
    allowNull: false
  },
  image: {
    type: DataTypes2.STRING,
    allowNull: false
  },
  price: {
    type: DataTypes2.INTEGER,
    allowNull: false
  },
  duration: {
    type: DataTypes2.INTEGER,
    allowNull: false
  },
  category_id: {
    type: DataTypes2.STRING,
    allowNull: false
  },
  userId: {
    type: DataTypes2.STRING,
    allowNull: false
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "courses"
});
User_modal_default.hasMany(Courses, { foreignKey: "userId", sourceKey: "userId" });
Courses.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId" });
var courses_modal_default = Courses;

// src/Modal/Cart.modal.js
var CartItem = sequelize_default.define("cart_items", {
  id: {
    type: DataTypes3.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes3.STRING,
    allowNull: false
  },
  course_id: {
    type: DataTypes3.INTEGER,
    allowNull: false
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "cart_items"
});
User_modal_default.hasMany(CartItem, { foreignKey: "userId", sourceKey: "userId" });
CartItem.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId" });
courses_modal_default.hasMany(CartItem, { foreignKey: "course_id" });
CartItem.belongsTo(courses_modal_default, { foreignKey: "course_id" });
var Cart_modal_default = CartItem;

// src/Modal/order.js
import { DataTypes as DataTypes6 } from "sequelize";

// src/Modal/Payment.modal.js
import { DataTypes as DataTypes4 } from "sequelize";
var Payment = sequelize_default.define("payments", {
  id: {
    type: DataTypes4.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes4.STRING,
    allowNull: false
  },
  name: DataTypes4.STRING,
  email: DataTypes4.STRING,
  phone: DataTypes4.STRING,
  total_amount: {
    type: DataTypes4.INTEGER,
    allowNull: false
  },
  payment_id: DataTypes4.STRING,
  order_id: DataTypes4.STRING,
  payment_method: DataTypes4.STRING,
  status: {
    type: DataTypes4.ENUM("PENDING", "SUCCESS", "FAILED"),
    defaultValue: "PENDING"
  },
  courseIds: {
    type: DataTypes4.JSON,
    allowNull: true,
    defaultValue: []
  },
  failure_reason: {
    type: DataTypes4.STRING,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "payments"
});
User_modal_default.hasMany(Payment, { foreignKey: "userId", sourceKey: "userId", as: "payments" });
Payment.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId", as: "user" });
var Payment_modal_default = Payment;

// src/Modal/OrderCourse.modal.js
import { DataTypes as DataTypes5 } from "sequelize";
var OrderCourses = sequelize_default.define("order_courses", {
  orderId: {
    type: DataTypes5.INTEGER,
    allowNull: false
  },
  courseId: {
    type: DataTypes5.INTEGER,
    allowNull: false
  }
}, {
  timestamps: false,
  tableName: "order_courses"
});
var OrderCourse_modal_default = OrderCourses;

// src/Modal/order.js
var Order = sequelize_default.define("orders", {
  orderId: {
    type: DataTypes6.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes6.STRING,
    allowNull: false
  },
  totalAmount: {
    type: DataTypes6.INTEGER,
    allowNull: false
  },
  quantity: {
    type: DataTypes6.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes6.ENUM("pending", "completed", "cancelled"),
    allowNull: false
  },
  payment_id: {
    type: DataTypes6.INTEGER,
    allowNull: true,
    field: "payment_id"
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "orders"
});
var order_default = Order;

// src/Modal/Wallet.modal.js
import { DataTypes as DataTypes7 } from "sequelize";
var Wallet = sequelize_default.define("wallets", {
  id: { type: DataTypes7.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes7.STRING, allowNull: false, unique: true },
  balance: { type: DataTypes7.DECIMAL(10, 2), allowNull: false, defaultValue: 0 }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "wallets",
  freezeTableName: true
});
Wallet.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId", as: "user" });
User_modal_default.hasOne(Wallet, { foreignKey: "userId", sourceKey: "userId", as: "wallet" });
var Wallet_modal_default = Wallet;

// src/Modal/Commission.modal.js
import { DataTypes as DataTypes8 } from "sequelize";
var Commission = sequelize_default.define("commissions", {
  id: { type: DataTypes8.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes8.STRING, allowNull: false },
  buyerUserId: { type: DataTypes8.STRING, allowNull: false },
  orderId: { type: DataTypes8.INTEGER, allowNull: false },
  amount: { type: DataTypes8.DECIMAL(10, 2), allowNull: false },
  percentage: { type: DataTypes8.DECIMAL(5, 2), allowNull: false },
  level: { type: DataTypes8.INTEGER, allowNull: false },
  type: { type: DataTypes8.ENUM("level1", "level2"), allowNull: false }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "commissions",
  freezeTableName: true
});
var Commission_modal_default = Commission;

// src/Modal/Booking.modal.js
import { DataTypes as DataTypes9 } from "sequelize";
var BOOKING_STATUSES = [
  "needs_schedule",
  // paid, no visit time yet
  "requested",
  "confirmed",
  "on_the_way",
  "in_progress",
  "completed",
  "cancelled"
];
var status = {
  type: DataTypes9.STRING(20),
  allowNull: false,
  validate: { isIn: [BOOKING_STATUSES] }
};
var Booking = sequelize_default.define("bookings", {
  orderId: { type: DataTypes9.INTEGER, primaryKey: true, autoIncrement: false },
  status: { ...status, defaultValue: "needs_schedule" },
  visit_date: DataTypes9.DATEONLY,
  visit_slot: DataTypes9.STRING(11),
  address: DataTypes9.STRING(400),
  phone: DataTypes9.STRING(20),
  notes: DataTypes9.STRING(300),
  employeeUserId: { type: DataTypes9.STRING, field: "employeeUserId" }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "bookings",
  indexes: [{ fields: ["employeeUserId"] }]
});
var BookingEvent = sequelize_default.define("booking_events", {
  id: { type: DataTypes9.INTEGER, primaryKey: true, autoIncrement: true },
  orderId: { type: DataTypes9.INTEGER, allowNull: false },
  status,
  byUserId: { type: DataTypes9.STRING, allowNull: false, field: "byUserId" }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false,
  tableName: "booking_events",
  indexes: [{ fields: ["orderId"] }]
});
var BookingPhoto = sequelize_default.define("booking_photos", {
  id: { type: DataTypes9.INTEGER, primaryKey: true, autoIncrement: true },
  orderId: { type: DataTypes9.INTEGER, allowNull: false },
  kind: { type: DataTypes9.STRING(10), allowNull: false, validate: { isIn: [["before", "after"]] } },
  url: { type: DataTypes9.STRING(500), allowNull: false },
  public_id: { type: DataTypes9.STRING, allowNull: false },
  byUserId: { type: DataTypes9.STRING, allowNull: false, field: "byUserId" }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false,
  tableName: "booking_photos",
  indexes: [{ fields: ["orderId"] }]
});

// src/Modal/Invoice.modal.js
import { DataTypes as DataTypes10 } from "sequelize";
var Invoice = sequelize_default.define("invoices", {
  orderId: { type: DataTypes10.INTEGER, primaryKey: true, autoIncrement: false },
  invoice_no: { type: DataTypes10.STRING(16), allowNull: false, unique: true },
  // GST allows 16 characters
  financial_year: { type: DataTypes10.STRING(5), allowNull: false },
  // "26-27"
  serial: { type: DataTypes10.INTEGER, allowNull: false }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false,
  tableName: "invoices",
  indexes: [{ unique: true, fields: ["financial_year", "serial"] }]
});

// src/Modal/Notification.modal.js
import { DataTypes as DataTypes11 } from "sequelize";
var NOTIFICATION_EVENTS = ["booked", "completed", "cancelled", "test"];
var Notification = sequelize_default.define("notifications", {
  id: { type: DataTypes11.INTEGER, primaryKey: true, autoIncrement: true },
  event: { type: DataTypes11.STRING(20), allowNull: false, validate: { isIn: [NOTIFICATION_EVENTS] } },
  orderId: { type: DataTypes11.INTEGER, allowNull: false },
  // below zero for a test alert, which has no booking
  phone: { type: DataTypes11.STRING(20), allowNull: false },
  details: { type: DataTypes11.JSON, allowNull: false },
  // title, booking, customer, services, amount, visit
  // off: WhatsApp was not set up. pending: waiting to be sent, or sent again.
  status: { type: DataTypes11.STRING(10), allowNull: false, defaultValue: "pending" },
  // pending | sending | sent | failed | off
  attempts: { type: DataTypes11.INTEGER, allowNull: false, defaultValue: 0 },
  error: DataTypes11.STRING(300),
  message_id: DataTypes11.STRING(200),
  sent_at: DataTypes11.DATE,
  read_at: DataTypes11.DATE
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "notifications",
  // The browser and the Cashfree webhook can report the same payment, so one row per event.
  indexes: [{ unique: true, fields: ["orderId", "event"] }, { fields: ["status"] }]
});

// src/Modal/NotificationMessage.modal.js
import { DataTypes as DataTypes12 } from "sequelize";
var NotificationMessage = sequelize_default.define("notification_messages", {
  id: { type: DataTypes12.INTEGER, primaryKey: true, autoIncrement: true },
  notificationId: { type: DataTypes12.INTEGER, allowNull: false },
  phone: { type: DataTypes12.STRING(20), allowNull: false },
  // see service/notificationChannels.js
  // off: that channel was not set up. pending: waiting to be sent, or sent again.
  status: { type: DataTypes12.STRING(10), allowNull: false, defaultValue: "pending" },
  // pending | sending | sent | failed | off
  attempts: { type: DataTypes12.INTEGER, allowNull: false, defaultValue: 0 },
  error: DataTypes12.STRING(300),
  message_id: DataTypes12.STRING(200),
  sent_at: DataTypes12.DATE
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "notification_messages",
  indexes: [{ unique: true, fields: ["notificationId", "phone"] }, { fields: ["status"] }]
});

// src/Modal/AdminPushSubscription.modal.js
import { DataTypes as DataTypes13 } from "sequelize";
var AdminPushSubscription = sequelize_default.define("admin_push_subscriptions", {
  id: { type: DataTypes13.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes13.INTEGER, allowNull: false },
  // Users.id
  endpoint: { type: DataTypes13.STRING(1e3), allowNull: false },
  p256dh: { type: DataTypes13.STRING(200), allowNull: false },
  auth: { type: DataTypes13.STRING(100), allowNull: false }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "admin_push_subscriptions",
  indexes: [{ unique: true, fields: ["endpoint"] }, { fields: ["user_id"] }]
});

// src/Modal/Rate.modal.js
import { DataTypes as DataTypes14 } from "sequelize";
var ServiceRate = sequelize_default.define("service_rates", {
  id: { type: DataTypes14.INTEGER, primaryKey: true, autoIncrement: true },
  course_id: { type: DataTypes14.INTEGER, allowNull: false },
  label: { type: DataTypes14.STRING(60), allowNull: false },
  price: { type: DataTypes14.INTEGER, allowNull: false },
  // rupees, including GST
  position: { type: DataTypes14.INTEGER, allowNull: false, defaultValue: 0 }
}, {
  timestamps: false,
  tableName: "service_rates",
  indexes: [{ fields: ["course_id"] }]
});
var CartRate = sequelize_default.define("cart_rates", {
  userId: { type: DataTypes14.STRING, primaryKey: true, field: "userId" },
  course_id: { type: DataTypes14.INTEGER, primaryKey: true, autoIncrement: false },
  rate_id: { type: DataTypes14.INTEGER, allowNull: false }
}, { timestamps: false, tableName: "cart_rates" });
var PaymentRate = sequelize_default.define("payment_rates", {
  payment_id: { type: DataTypes14.INTEGER, primaryKey: true, autoIncrement: false },
  course_id: { type: DataTypes14.INTEGER, primaryKey: true, autoIncrement: false },
  label: DataTypes14.STRING(60),
  price: { type: DataTypes14.INTEGER, allowNull: false }
}, { timestamps: false, tableName: "payment_rates" });

// src/Modal/index.js
User_modal_default.hasMany(order_default, { foreignKey: "userId", sourceKey: "userId" });
order_default.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId", as: "user" });
User_modal_default.hasMany(Cart_modal_default, { foreignKey: "userId", sourceKey: "userId" });
Cart_modal_default.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId" });
Payment_modal_default.hasOne(order_default, { foreignKey: "payment_id" });
order_default.belongsTo(Payment_modal_default, { foreignKey: "payment_id", as: "payment" });
order_default.belongsToMany(courses_modal_default, {
  through: OrderCourse_modal_default,
  foreignKey: "orderId",
  otherKey: "courseId",
  as: "ordered_courses"
});
courses_modal_default.belongsToMany(order_default, {
  through: OrderCourse_modal_default,
  foreignKey: "courseId",
  otherKey: "orderId"
});
User_modal_default.hasMany(Payment_modal_default, { foreignKey: "userId", sourceKey: "userId" });
Payment_modal_default.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId" });
courses_modal_default.hasMany(Cart_modal_default, { foreignKey: "course_id" });
Cart_modal_default.belongsTo(courses_modal_default, { foreignKey: "course_id", as: "courses" });
User_modal_default.hasOne(Wallet_modal_default, {
  foreignKey: "userId",
  sourceKey: "userId",
  constraints: false
  // ✅ Yahi fix hai
});
Wallet_modal_default.belongsTo(User_modal_default, {
  foreignKey: "userId",
  targetKey: "userId",
  constraints: false
  // ✅ Yahi fix hai
});
User_modal_default.hasMany(Commission_modal_default, {
  foreignKey: "userId",
  sourceKey: "userId",
  as: "commissionsReceived",
  constraints: false
  // ✅ Yahi fix hai
});
Commission_modal_default.belongsTo(User_modal_default, {
  foreignKey: "userId",
  targetKey: "userId",
  as: "recipient",
  constraints: false
  // ✅ Yahi fix hai
});
User_modal_default.hasMany(Commission_modal_default, {
  foreignKey: "buyerUserId",
  sourceKey: "userId",
  as: "commissionsPaid",
  constraints: false
  // ✅ Yahi fix hai
});
Commission_modal_default.belongsTo(User_modal_default, {
  foreignKey: "buyerUserId",
  targetKey: "userId",
  as: "buyer",
  constraints: false
  // ✅ Yahi fix hai
});
order_default.hasMany(Commission_modal_default, {
  foreignKey: "orderId",
  sourceKey: "orderId",
  constraints: false
  // ✅ Yahi fix hai
});
Commission_modal_default.belongsTo(order_default, {
  foreignKey: "orderId",
  targetKey: "orderId",
  constraints: false
  // ✅ Yahi fix hai
});
order_default.hasOne(Invoice, { foreignKey: "orderId", as: "invoice", constraints: false });
order_default.hasOne(Booking, { foreignKey: "orderId", as: "booking", constraints: false });
Booking.belongsTo(User_modal_default, { foreignKey: "employeeUserId", targetKey: "userId", as: "employee", constraints: false });
Booking.hasMany(BookingEvent, { foreignKey: "orderId", as: "events", constraints: false });
Booking.hasMany(BookingPhoto, { foreignKey: "orderId", as: "photos", constraints: false });
courses_modal_default.hasMany(ServiceRate, { foreignKey: "course_id", as: "rates", constraints: false });
Notification.hasMany(NotificationMessage, { foreignKey: "notificationId", as: "messages", constraints: false });
NotificationMessage.belongsTo(Notification, { foreignKey: "notificationId", as: "notification", constraints: false });
AdminPushSubscription.belongsTo(User_modal_default, { foreignKey: "user_id", as: "user", constraints: false });

// utils/seedAdmin.js
import bcrypt from "bcryptjs";
import { Op } from "sequelize";
var seedAdmin = async () => {
  try {
    const adminEmail = "admin@gmail.com";
    const adminID = "ADMIN001";
    const existingAdmin = await User_modal_default.findOne({
      where: {
        [Op.or]: [
          { email: adminEmail },
          { userId: adminID }
        ]
      }
    });
    if (existingAdmin) {
      console.log("\u2705 Admin already exists (Email or ID match)");
      return;
    }
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await User_modal_default.create({
      name: "Deepanshu",
      email: adminEmail,
      phone: "7065867460",
      password: hashedPassword,
      role: "admin",
      userId: adminID
    });
    console.log("\u{1F525} Default Admin Created Successfully");
  } catch (error) {
    console.error("\u26A0\uFE0F Admin seeding error (Skipped):", error.name);
  }
};

// src/Router/EmailVerify/sendEmail.js
import { Router } from "express";
import crypto from "crypto";

// src/Router/EmailVerify/sendEmailHtml.js
function buildEmailHtml({ name = "User", code, minutes = 10 }) {
  const expiryText = `${minutes} minute${minutes > 1 ? "s" : ""}`;
  const companyName = "DM Advance Tech";
  const primaryColor = "#2563eb";
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>OTP Verification - ${companyName}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; color: #334155;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; margin-top: 40px; margin-bottom: 40px; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
        
        <div style="background-color: ${primaryColor}; padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">
            ${companyName}
          </h1>
        </div>

        <div style="padding: 40px 30px;">
          <h2 style="color: #1e293b; font-size: 20px; font-weight: 700; margin-top: 0;">Hello ${name},</h2>
          <p style="font-size: 16px; line-height: 1.6; color: #475569;">
            We received a request to access your <strong>${companyName}</strong> account. Please use the following verification code to proceed. This code is valid for <strong>${expiryText}</strong>.
          </p>

          <div style="margin: 35px 0; padding: 25px; background-color: #f8fafc; border: 1px dashed ${primaryColor}; border-radius: 12px; text-align: center;">
            <span style="display: block; font-size: 12px; text-transform: uppercase; color: #64748b; font-weight: 600; margin-bottom: 10px; letter-spacing: 1px;">Your Verification Code</span>
            <div style="font-size: 36px; letter-spacing: 8px; font-weight: 800; color: ${primaryColor}; font-family: monospace;">${code}</div>
          </div>

          <p style="font-size: 14px; color: #64748b; line-height: 1.5;">
            If you didn't make this request, you can safely ignore this email. Your account security is our top priority.
          </p>
          
          <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0; font-size: 14px; font-weight: 600; color: #1e293b;">Team ${companyName}</p>
              <p style="margin: 5px 0 0 0; font-size: 12px; color: #94a3b8;">Empowering Next-Gen Learning</p>
          </div>
        </div>

        <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="font-size: 12px; color: #94a3b8; margin: 0;">
            &copy; ${(/* @__PURE__ */ new Date()).getFullYear()} ${companyName}. All rights reserved.
          </p>
          <div style="margin-top: 10px;">
              <a href="#" style="color: ${primaryColor}; text-decoration: none; font-size: 12px; margin: 0 10px;">Support</a>
              <a href="#" style="color: ${primaryColor}; text-decoration: none; font-size: 12px; margin: 0 10px;">Privacy Policy</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

// utils/mailer.js
import { Resend } from "resend";

// src/Router/EmailVerify/nodemailer.js
import nodemailer from "nodemailer";
function createTransporter() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
}

// utils/mailer.js
async function sendOtpEmail({ to, subject, html }) {
  const fromName = process.env.EMAIL_FROM_NAME || "DM Advance Tech";
  const fromEmail = process.env.EMAIL_USER || "techdmadvance@gmail.com";
  if (process.env.RESEND_API_KEY) {
    const resend2 = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.EMAIL_FROM || `${fromName} <onboarding@resend.dev>`;
    const { data, error } = await resend2.emails.send({
      from,
      to: [to],
      subject,
      html
    });
    if (error) {
      throw new Error(`Resend Error: ${error.message}`);
    }
    return data;
  }
  if (process.env.BREVO_API_KEY) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        sender: {
          name: fromName,
          email: fromEmail
        },
        to: [{ email: to }],
        subject,
        htmlContent: html
      })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(`Brevo Error: ${data.message || JSON.stringify(data)}`);
    }
    return data;
  }
  const transporter = createTransporter();
  const info = await transporter.sendMail({
    to,
    from: `"${fromName}" <${fromEmail}>`,
    subject,
    html
  });
  return info;
}

// config/redisClient.js
import Redis from "ioredis";
var redis = new Redis(process.env.RADIS_URL);
redis.on("error", (err) => {
  console.error("Redis error:", err);
});
redis.on("connect", () => {
  console.log("Connected to Redis \u2705");
});
var redisClient_default = redis;

// src/Router/EmailVerify/sendEmail.js
var sendCode = Router();
function generateOtp() {
  return String(crypto.randomInt(0, 1e4)).padStart(4, "0");
}
sendCode.post("/", async (req, res) => {
  try {
    const { userId, email } = req.body;
    if (!userId || !email)
      return res.status(400).json({ success: false, error: "Missing fields" });
    const user2 = await User_modal_default.findOne({ where: { userId, email } });
    if (!user2)
      return res.status(404).json({ success: false, error: "Invalid userId or email" });
    const key = `otp:${email.toLowerCase()}`;
    const otp = generateOtp();
    await redisClient_default.del(key);
    const isSet = await redisClient_default.set(key, otp, "EX", 300);
    console.log("Redis SET result:", isSet);
    (async () => {
      try {
        await sendOtpEmail({
          to: email,
          subject: "OTP Verification",
          html: buildEmailHtml({ name: user2.userId, code: otp })
        });
        console.log(`[EmailVerify] OTP email sent successfully to ${email}`);
      } catch (mailErr) {
        console.error("[EmailVerify] Mail send error:", mailErr);
      }
    })();
    return res.status(200).json({
      success: true,
      message: "OTP sent",
      user: {
        id: user2.id,
        userId: user2.userId,
        name: user2.name,
        email: user2.email,
        phone: user2.phone,
        referalCode: user2.referalCode,
        parent_code: user2.parent_code
      }
    });
  } catch (err) {
    console.log("OTP send error", err);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
});
var sendEmail_default = sendCode;

// src/Router/EmailVerify/verifyEmail.js
import { Router as Router2 } from "express";
import jwt from "jsonwebtoken";
var verifyCode = Router2();
verifyCode.post("/", async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ success: false, error: "email & code required" });
    const key = `otp:${email.toLowerCase()}`;
    const storedOtp = await redisClient_default.get(key);
    console.log("Stored OTP:", storedOtp);
    if (!storedOtp) return res.status(400).json({ success: false, error: "OTP expired" });
    if (storedOtp !== String(code)) return res.status(401).json({ success: false, error: "Invalid OTP" });
    await redisClient_default.del(key);
    const user2 = await User_modal_default.findOne({ where: { email } });
    const token2 = jwt.sign(user2.toJSON(), process.env.JWT_SECRET, { expiresIn: "2d" });
    return res.json({
      success: true,
      message: "OTP verified",
      token: token2,
      user: {
        id: user2.id,
        userId: user2.userId,
        name: user2.name,
        email: user2.email,
        phone: user2.phone,
        referalCode: user2.referalCode,
        parent_code: user2.parent_code
      }
    });
  } catch {
    return res.status(500).json({ success: false, error: "Verification error" });
  }
});
var verifyEmail_default = verifyCode;

// src/Router/User/createUser.js
import { Router as Router3 } from "express";
import bcrypt2 from "bcryptjs";
import jwt2 from "jsonwebtoken";
var createUser = Router3();
createUser.post("/", async (req, res) => {
  try {
    const { name, email, password, phone, referalCode } = req.body;
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const exists = await User_modal_default.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({ error: "Email already exists" });
    }
    let parent_code = null;
    let ref_by_id = null;
    let referredByUser = null;
    if (referalCode) {
      const parent = await User_modal_default.findOne({ where: { referalCode } });
      if (!parent) {
        return res.status(400).json({ error: "Invalid referral code" });
      }
      parent_code = parent.referalCode;
      ref_by_id = parent.id;
      referredByUser = {
        id: parent.id,
        name: parent.name,
        email: parent.email,
        userId: parent.userId,
        referalCode: parent.referalCode
      };
    }
    const hashedPassword = await bcrypt2.hash(password, 10);
    let userId;
    do {
      userId = name.slice(0, 4).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
    } while (await User_modal_default.findOne({ where: { userId } }));
    let personalReferalCode;
    do {
      personalReferalCode = name.slice(0, 4).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase() + Math.floor(1e3 + Math.random() * 9e3);
    } while (await User_modal_default.findOne({ where: { referalCode: personalReferalCode } }));
    const user2 = await User_modal_default.create({
      name,
      email,
      phone,
      password: hashedPassword,
      userId,
      referalCode: personalReferalCode,
      parent_code,
      ref_by_id
    });
    await Wallet_modal_default.create({ userId: user2.userId, balance: 0 });
    const token2 = jwt2.sign(
      { id: user2.id, userId: user2.userId, email: user2.email },
      process.env.JWT_SECRET,
      { expiresIn: "2d" }
    );
    res.status(201).json({
      success: true,
      token: token2,
      user: {
        id: user2.id,
        name: user2.name,
        email: user2.email,
        phone: user2.phone,
        userId: user2.userId,
        referalCode: user2.referalCode,
        parent_code: user2.parent_code,
        ref_by_id: user2.ref_by_id,
        created_at: user2.created_at
      },
      referredBy: referredByUser
    });
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});
var createUser_default = createUser;

// src/Router/User/users.js
import { Router as Router4 } from "express";
var users = Router4();
users.get("/", async (req, res) => {
  try {
    console.log("\u{1F50D} Fetching users...");
    const users2 = await User_modal_default.findAll({
      logging: console.log
      // Sequelize query log enable
    });
    console.log("\u{1F4CB} Found users:", users2.length, users2);
    res.status(200).json({ users: users2 });
  } catch (error) {
    console.error("\u274C User fetch error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var users_default = users;

// src/Router/User/verifyPassword.js
import { Router as Router5 } from "express";
import bcrypt3 from "bcryptjs";
import jwt3 from "jsonwebtoken";
var verifyPassword = Router5();
verifyPassword.post("/", async (req, res) => {
  try {
    const { userId, password } = req.body;
    const user2 = await User_modal_default.findOne({ where: { userId } });
    if (!user2) return res.status(404).json({ error: "User not found" });
    const valid = await bcrypt3.compare(password, user2.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });
    const token2 = jwt3.sign(
      { id: user2.id, userId: user2.userId, email: user2.email },
      process.env.JWT_SECRET,
      { expiresIn: "6d" }
    );
    res.json({ token: token2 });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});
var verifyPassword_default = verifyPassword;

// src/Router/User/$user.js
import { Router as Router6 } from "express";

// middleware/authentication.js
import jwt4 from "jsonwebtoken";
var authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Token missing" });
    }
    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return res.status(401).json({ error: "Invalid token format" });
    }
    const token2 = parts[1];
    const decoded = jwt4.verify(token2, process.env.JWT_SECRET);
    const user2 = await User_modal_default.findByPk(decoded.id, {
      attributes: [
        "id",
        "userId",
        "role",
        "referalCode",
        "parent_code"
      ]
    });
    if (!user2) {
      return res.status(401).json({ error: "User no longer exists" });
    }
    if (decoded.viewedBy) {
      const admin = await User_modal_default.findByPk(decoded.viewedBy, { attributes: ["role"] });
      if (admin?.role !== "admin") {
        return res.status(403).json({ error: "Token invalid or expired" });
      }
      if (req.method !== "GET") {
        console.log(`Admin ${decoded.viewedBy} as ${user2.userId}: ${req.method} ${req.originalUrl}`);
      }
    }
    req.user = {
      id: user2.id,
      userId: user2.userId,
      role: user2.role,
      referalCode: user2.referalCode,
      parent_code: user2.parent_code
    };
    next();
  } catch (err) {
    return res.status(403).json({ error: "Token invalid or expired" });
  }
};

// src/Router/User/$user.js
var user = Router6();
user.get("/:userId", authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUser = await User_modal_default.findOne({
      where: { userId },
      attributes: [
        "id",
        "name",
        "email",
        "phone",
        "userId",
        "referalCode",
        "parent_code",
        "ref_by_id",
        "created_at",
        "updated_at",
        "role"
      ]
    });
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }
    let referredBy = null;
    if (currentUser.ref_by_id) {
      const parentUser = await User_modal_default.findByPk(currentUser.ref_by_id, {
        attributes: ["id", "name", "email", "userId", "referalCode"]
      });
      if (parentUser) {
        referredBy = {
          id: parentUser.id,
          name: parentUser.name,
          email: parentUser.email,
          userId: parentUser.userId,
          referalCode: parentUser.referalCode
        };
      }
    }
    const downlineUsers = await User_modal_default.findAll({
      where: { parent_code: currentUser.referalCode },
      attributes: ["id", "name", "email", "userId", "referalCode", "created_at"]
    });
    res.json({
      user: {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        userId: currentUser.userId,
        referalCode: currentUser.referalCode,
        parent_code: currentUser.parent_code,
        ref_by_id: currentUser.ref_by_id,
        created_at: currentUser.created_at,
        role: currentUser.role
      },
      referredBy,
      totalDownline: downlineUsers.length,
      downlineUsers: downlineUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        userId: u.userId,
        referalCode: u.referalCode,
        joinedAt: u.created_at
      }))
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});
var user_default = user;

// src/Router/EmailForget/forgetSendOtp.js
import { Router as Router7 } from "express";
import crypto2 from "crypto";
var forgetSendOtp = Router7();
function generateOtp2() {
  return String(crypto2.randomInt(0, 1e4)).padStart(4, "0");
}
forgetSendOtp.post("/", async (req, res) => {
  try {
    const { email, userId } = req.body;
    if (!email || !userId) return res.status(400).json({ success: false, error: "Missing fields" });
    const user2 = await User_modal_default.findOne({ where: { userId, email } });
    if (!user2) return res.status(404).json({ success: false, error: "User not found" });
    const key = `otp:forget:${email.toLowerCase()}`;
    const otp = generateOtp2();
    await redisClient_default.del(key);
    await redisClient_default.set(key, otp, "EX", 300);
    (async () => {
      try {
        await sendOtpEmail({
          to: email,
          subject: "Reset Password OTP",
          html: buildEmailHtml({ name: user2.userId, code: otp })
        });
        console.log(`[EmailForget] Reset OTP email sent successfully to ${email}`);
      } catch (mailErr) {
        console.error("[EmailForget] Mail send error:", mailErr);
      }
    })();
    return res.json({ success: true, message: "OTP sent" });
  } catch {
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
});
var forgetSendOtp_default = forgetSendOtp;

// src/Router/EmailForget/verifyForgetOtp.js
import { Router as Router8 } from "express";
import jwt5 from "jsonwebtoken";
var verifyForgetOtp = Router8();
verifyForgetOtp.post("/", async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ success: false, error: "Missing fields" });
    const key = `otp:forget:${email.toLowerCase()}`;
    const storedOtp = await redisClient_default.get(key);
    if (!storedOtp) return res.status(400).json({ success: false, error: "OTP expired" });
    if (String(storedOtp) !== String(code)) {
      return res.status(401).json({ success: false, error: "Invalid OTP" });
    }
    const user2 = await User_modal_default.findOne({ where: { email } });
    if (!user2) return res.status(404).json({ success: false, error: "User not found" });
    await redisClient_default.del(key);
    const token2 = jwt5.sign(
      { id: user2.id, email: user2.email, userId: user2.userId },
      process.env.JWT_SECRET || "mysecretkey",
      { expiresIn: "1h" }
    );
    return res.json({ success: true, token: token2, message: "OTP verified" });
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
});
var verifyForgetOtp_default = verifyForgetOtp;

// src/Router/EmailForget/updatePassword.js
import { Router as Router9 } from "express";
import bcrypt4 from "bcryptjs";
import jwt6 from "jsonwebtoken";
var updatePassword = Router9();
updatePassword.patch("/", async (req, res) => {
  try {
    const { email, confirmPassword } = req.body;
    if (!email || !confirmPassword)
      return res.status(400).json({ success: false, error: "Missing fields" });
    const user2 = await User_modal_default.findOne({ where: { email } });
    if (!user2) return res.status(404).json({ success: false, error: "User not found" });
    user2.password = await bcrypt4.hash(confirmPassword, 10);
    await user2.save();
    const token2 = jwt6.sign(user2.toJSON(), process.env.JWT_SECRET, { expiresIn: "2d" });
    res.status(200).json({
      success: true,
      message: "Password updated successfully",
      token: token2,
      user: {
        name: user2.name,
        email: user2.email,
        phone: user2.phone,
        referalCode: user2.referalCode,
        parent_code: user2.parent_code,
        ref_by_id: user2.ref_by_id,
        userId: user2.userId
      }
    });
  } catch (error) {
    console.error("Password Update Error:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
});
var updatePassword_default = updatePassword;

// src/Router/Courses/courses.js
import { Router as Router10 } from "express";

// src/service/rateService.js
var MAX_RATES = 20;
var MAX_PRICE = 1e7;
var RateError = class extends Error {
};
var withRates = {
  model: ServiceRate,
  as: "rates",
  attributes: ["id", "label", "price"],
  separate: true,
  order: [["position", "ASC"], ["id", "ASC"]]
};
function readRates(value) {
  if (value === void 0) return null;
  let list;
  try {
    list = typeof value === "string" ? JSON.parse(value) : value;
  } catch {
    list = null;
  }
  if (!Array.isArray(list)) throw new RateError("Rates are not in the right format.");
  if (list.length === 1) throw new RateError("Add at least two rates, or use a single price.");
  if (list.length > MAX_RATES) throw new RateError(`A service can have up to ${MAX_RATES} rates.`);
  const seen = /* @__PURE__ */ new Set();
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
var lowestPrice = (rates) => Math.min(...rates.map((r) => r.price));
async function saveRates(courseId, rates, transaction) {
  const current = await ServiceRate.findAll({ where: { course_id: courseId }, transaction });
  const kept = /* @__PURE__ */ new Set();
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
function priceFor(service, rateId) {
  const rates = service.rates ?? [];
  if (rates.length === 0) return { rate: null, price: Number(service.price) };
  const rate = rates.find((r) => r.id === Number(rateId));
  return rate ? { rate, price: rate.price } : null;
}
async function applyPaidRates(rows) {
  const ids = [...new Set(rows.map(([id]) => id).filter(Boolean))];
  if (ids.length === 0) return;
  const paid = new Map(
    (await PaymentRate.findAll({ where: { payment_id: ids }, raw: true })).map((r) => [`${r.payment_id}:${r.course_id}`, r])
  );
  for (const [paymentId, services] of rows) {
    for (const service of services ?? []) {
      const line = paid.get(`${paymentId}:${service.id}`);
      if (!line) continue;
      service.price = line.price;
      service.rate_label = line.label;
    }
  }
}
async function ordersWithPaidRates(orders) {
  const plain = orders.map((o) => o.toJSON());
  await applyPaidRates(plain.map((o) => [o.payment_id, o.ordered_courses]));
  return plain;
}

// src/Router/Courses/courses.js
var courses = Router10();
courses.get("/", async (req, res) => {
  try {
    const coursesList = await courses_modal_default.findAll({
      include: [
        {
          model: User_modal_default,
          attributes: ["userId", "email", "name", "phone"]
        },
        withRates
      ],
      order: [["id", "ASC"]]
    });
    res.status(200).json({ courses: coursesList });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var courses_default = courses;

// src/Router/Courses/createCourses.js
import { Router as Router11 } from "express";

// middleware/upload.js
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});
var storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "courses",
    allowed_formats: ["jpg", "png", "jpeg", "webp", "avif"],
    public_id: (req, file) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      return file.fieldname + "-" + uniqueSuffix;
    }
  }
});
var upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});
var uploadCourseImage = upload.single("image");

// middleware/roleMiddleware.js
var allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};

// src/Router/Courses/createCourses.js
var createCourses = Router11();
createCourses.post("/", authenticateToken, allowRoles("admin"), uploadCourseImage, async (req, res) => {
  try {
    const { course_name, lesson, description, duration, category_id } = req.body;
    const rates = readRates(req.body.rates) ?? [];
    const price = rates.length > 0 ? lowestPrice(rates) : req.body.price;
    const user_id = req.user.userId;
    if (!course_name || !description || !price || !duration || !category_id || !lesson) {
      return res.status(400).json({ error: "Missing required fields." });
    }
    const priceNum = parseFloat(price);
    const durationNum = parseInt(duration);
    if (isNaN(priceNum)) return res.status(400).json({ error: "Price must be a number." });
    if (isNaN(durationNum)) return res.status(400).json({ error: "Duration must be a number." });
    const user2 = await User_modal_default.findOne({ where: { userId: user_id } });
    if (!user2) return res.status(404).json({ error: "User not found." });
    if (!req.file) return res.status(400).json({ error: "Image file is required." });
    const imageURL = req.file.path;
    const course = await sequelize_default.transaction(async (transaction) => {
      const created = await courses_modal_default.create({
        course_name,
        description,
        image: imageURL,
        price: priceNum,
        duration: durationNum,
        category_id,
        userId: user_id,
        lesson
      }, { transaction });
      await saveRates(created.id, rates, transaction);
      return created.reload({ include: [withRates], transaction });
    });
    res.status(200).json({
      message: "Course created successfully.",
      course
    });
  } catch (err) {
    if (err instanceof RateError) return res.status(400).json({ error: err.message });
    console.error("Error:", err);
    res.status(500).json({ error: err.message });
  }
});
var createCourses_default = createCourses;

// src/Router/Courses/manageCourses.js
import { Router as Router12 } from "express";
import fs from "fs";
var manageCourses = Router12();
manageCourses.put("/:id", authenticateToken, allowRoles("admin"), uploadCourseImage, async (req, res) => {
  try {
    const courseId = req.params.id;
    const { rates: sentRates, ...updates } = req.body;
    const rates = readRates(sentRates);
    const course = await courses_modal_default.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found." });
    }
    let oldImagePath = course.image;
    let newImagePath = updates.image || oldImagePath;
    if (req.file) {
      newImagePath = req.file.path;
      updates.image = newImagePath;
      if (oldImagePath && fs.existsSync(oldImagePath)) {
        fs.unlink(oldImagePath, (err) => {
          if (err) console.error("Error deleting old file:", err);
        });
      }
    }
    await sequelize_default.transaction(async (transaction) => {
      if (rates) await saveRates(course.id, rates, transaction);
      const current = await ServiceRate.findAll({ where: { course_id: course.id }, transaction });
      if (current.length > 0) updates.price = lowestPrice(current);
      await course.update(updates, { transaction });
    });
    await course.reload({ include: [withRates] });
    res.status(200).json({
      message: "Course updated successfully!",
      course
    });
  } catch (err) {
    if (err instanceof RateError) return res.status(400).json({ error: err.message });
    console.error("Error:", err);
    if (req.file) {
      fs.unlink(req.file.path, (unlinkErr) => {
        if (unlinkErr) console.error("Error deleting file:", unlinkErr);
      });
    }
    res.status(500).json({ error: err.message });
  }
});
manageCourses.delete("/:id", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const courseId = req.params.id;
    const course = await courses_modal_default.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found." });
    }
    const imagePath = course.image;
    await course.destroy();
    await ServiceRate.destroy({ where: { course_id: courseId } });
    if (imagePath && fs.existsSync(imagePath)) {
      fs.unlink(imagePath, (err) => {
        if (err) console.error("Error deleting image file:", err);
      });
    }
    res.status(200).json({ message: "Course deleted successfully!" });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var manageCourses_default = manageCourses;

// src/Router/my-users/index.js
import { Router as Router13 } from "express";
import { Op as Op2 } from "sequelize";
var myUsers = Router13();
myUsers.get("/", authenticateToken, async (req, res) => {
  try {
    const me = await User_modal_default.findOne({
      where: { userId: req.user.userId }
    });
    if (!me) {
      return res.status(404).json({
        error: "User not found",
        searchedUserId: req.user.userId
      });
    }
    const referredBy = me.ref_by_id ? await User_modal_default.findByPk(me.ref_by_id, {
      attributes: ["id", "userId", "name", "email", "referalCode"]
    }) : null;
    const level1Users = await User_modal_default.findAll({
      where: { parent_code: me.referalCode },
      attributes: [
        "id",
        "userId",
        "name",
        "email",
        "referalCode",
        "parent_code",
        "created_at"
      ],
      order: [["created_at", "ASC"]]
    });
    let level2Users = [];
    if (level1Users.length > 0) {
      const level1Codes = level1Users.map((u) => u.referalCode);
      level2Users = await User_modal_default.findAll({
        where: {
          parent_code: {
            [Op2.in]: level1Codes
          }
        },
        attributes: [
          "id",
          "userId",
          "name",
          "email",
          "referalCode",
          "parent_code",
          "created_at"
        ],
        order: [["created_at", "ASC"]]
      });
    }
    const downlineTree = level1Users.map((l1User) => {
      const children = level2Users.filter((l2User) => l2User.parent_code === l1User.referalCode).map((child) => ({
        id: child.id,
        userId: child.userId,
        name: child.name,
        email: child.email,
        referalCode: child.referalCode,
        joinedAt: child.created_at,
        level: 2
      }));
      return {
        id: l1User.id,
        userId: l1User.userId,
        name: l1User.name,
        email: l1User.email,
        referalCode: l1User.referalCode,
        joinedAt: l1User.created_at,
        level: 1,
        childrenCount: children.length,
        children
      };
    });
    const totalDownline = level1Users.length + level2Users.length;
    res.json({
      me: {
        id: me.id,
        userId: me.userId,
        name: me.name,
        email: me.email,
        referalCode: me.referalCode,
        parent_code: me.parent_code
      },
      referredBy: referredBy ? {
        id: referredBy.id,
        userId: referredBy.userId,
        name: referredBy.name,
        email: referredBy.email,
        referalCode: referredBy.referalCode
      } : null,
      stats: {
        totalDownline,
        level1Count: level1Users.length,
        level2Count: level2Users.length
      },
      downlineTree
    });
  } catch (err) {
    console.error("ERROR in /my-users:", err);
    res.status(500).json({
      error: "Server error",
      details: err.message
    });
  }
});
var my_users_default = myUsers;

// src/Router/Courses/coursesId.js
import { Router as Router14 } from "express";
var router = Router14();
router.get("/:id", async (req, res) => {
  try {
    const course = await courses_modal_default.findOne({
      where: { id: req.params.id },
      include: [withRates]
    });
    res.status(200).json({ course });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var coursesId_default = router;

// src/Router/Cart/cart.js
import { Router as Router15 } from "express";
var cartRouter = Router15();
cartRouter.get("/:userId", authenticateToken, async (req, res) => {
  try {
    const userIdFromToken = req.user.userId;
    const cart = await Cart_modal_default.findAll({
      where: { userId: userIdFromToken },
      include: [{
        model: courses_modal_default,
        attributes: ["id", "course_name", "price", "image", "duration", "category_id"],
        include: [withRates]
      }]
    });
    const choices = await CartRate.findAll({ where: { userId: userIdFromToken }, raw: true });
    const rateOf = new Map(choices.map((c) => [c.course_id, c.rate_id]));
    res.json(cart.map((row) => {
      const item = row.toJSON();
      if (!item.course) return item;
      const chosen = priceFor(item.course, rateOf.get(item.course_id));
      return {
        ...item,
        rate_id: chosen?.rate?.id ?? null,
        needsRate: !chosen,
        course: { ...item.course, price: chosen?.price ?? 0, rate_label: chosen?.rate?.label ?? null }
      };
    }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
var cart_default = cartRouter;

// src/Router/UserCourses/myCourses.js
import { Router as Router16 } from "express";

// src/Modal/UserCourse.modal.js
import { DataTypes as DataTypes15 } from "sequelize";
var UserCourse = sequelize_default.define("user_courses", {
  id: {
    type: DataTypes15.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes15.INTEGER,
    allowNull: false,
    references: {
      model: "Users",
      key: "id"
    }
  },
  course_id: {
    type: DataTypes15.INTEGER,
    allowNull: false
  },
  payment_id: {
    type: DataTypes15.INTEGER,
    allowNull: false
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "user_courses"
});
UserCourse.belongsTo(User_modal_default, { foreignKey: "userId" });
UserCourse.belongsTo(courses_modal_default, { foreignKey: "course_id" });
var UserCourse_modal_default = UserCourse;

// src/Router/UserCourses/myCourses.js
var myCoursesRouter = Router16();
myCoursesRouter.get("/:userId", async (req, res) => {
  try {
    const courses2 = await UserCourse_modal_default.findAll({
      where: { userId: req.params.userId },
      include: [{ model: courses_modal_default }]
    });
    res.json(courses2);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
var myCourses_default = myCoursesRouter;

// src/Router/Cart/cartCreate.js
import { Router as Router17 } from "express";
var createCart = Router17();
createCart.post("/", authenticateToken, async (req, res) => {
  try {
    const { course_id, rate_id } = req.body;
    const userIdFromToken = req.user.userId;
    if (!course_id) {
      return res.status(400).json({ message: "Course ID is required" });
    }
    const service = await courses_modal_default.findByPk(course_id, { include: [withRates] });
    if (!service) {
      return res.status(404).json({ message: "This service is no longer available" });
    }
    const chosen = priceFor(service, rate_id);
    if (!chosen) {
      return res.status(400).json({ message: "Choose a rate for this service" });
    }
    const saveChoice = () => chosen.rate ? CartRate.upsert({ userId: userIdFromToken, course_id: service.id, rate_id: chosen.rate.id }) : CartRate.destroy({ where: { userId: userIdFromToken, course_id: service.id } });
    const already = await Cart_modal_default.findOne({
      where: {
        userId: userIdFromToken,
        course_id
      }
    });
    if (already && chosen.rate) {
      await saveChoice();
      return res.json({ message: "Rate updated" });
    }
    if (already) {
      return res.status(400).json({ message: "This service is already in your cart" });
    }
    await saveChoice();
    await Cart_modal_default.create({
      userId: userIdFromToken,
      course_id
    });
    res.json({ message: "Added to your cart" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
var cartCreate_default = createCart;

// src/Router/Cart/deleteCart.js
import { Router as Router18 } from "express";
var deleteCart = Router18();
deleteCart.delete("/:course_id", authenticateToken, async (req, res) => {
  try {
    const { course_id } = req.params;
    const userIdFromToken = req.user.userId;
    const deleted = await Cart_modal_default.destroy({
      where: {
        course_id,
        userId: userIdFromToken
      }
    });
    await CartRate.destroy({ where: { course_id, userId: userIdFromToken } });
    if (!deleted) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    res.json({ message: "Removed from cart" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
var deleteCart_default = deleteCart;

// src/Router/Order/createOrder.js
import { Router as Router19 } from "express";

// src/service/invoiceService.js
import { QueryTypes } from "sequelize";
var LOCK = 20260401;
var financialYear = (date) => {
  const [year, month] = new Date(date).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).split("-").map(Number);
  const start = month >= 4 ? year : year - 1;
  return [start, start + 1].map((y) => String(y).slice(-2)).join("-");
};
async function issueInvoices() {
  try {
    await sequelize_default.transaction(async (transaction) => {
      await sequelize_default.query(`SELECT pg_advisory_xact_lock(${LOCK})`, { transaction });
      const orders = await sequelize_default.query(
        `SELECT o."orderId", o.created_at FROM orders o
                 LEFT JOIN invoices i ON i."orderId" = o."orderId"
                 WHERE o.status = 'completed' AND i."orderId" IS NULL ORDER BY o."orderId"`,
        { transaction, type: QueryTypes.SELECT }
      );
      const last = {};
      const rows = [];
      for (const order of orders) {
        const year = financialYear(order.created_at);
        last[year] ??= await Invoice.max("serial", { where: { financial_year: year }, transaction }) || 0;
        const serial = ++last[year];
        rows.push({ orderId: order.orderId, financial_year: year, serial, invoice_no: `DM/${year}/${String(serial).padStart(4, "0")}` });
      }
      if (rows.length) await Invoice.bulkCreate(rows, { transaction });
    });
  } catch (err) {
    console.error("Invoice number error:", err.message);
  }
}
async function addInvoiceNumbers(payments) {
  const orders = await order_default.findAll({
    where: { payment_id: payments.map((p) => p.id) },
    attributes: ["orderId", "payment_id"],
    include: [{ model: Invoice, as: "invoice", attributes: ["invoice_no"] }]
  });
  const byPayment = new Map(orders.map((o) => [o.payment_id, o]));
  for (const payment of payments) {
    const order = byPayment.get(payment.id);
    payment.booking_id = order?.orderId ?? null;
    payment.invoice_no = order?.invoice?.invoice_no ?? null;
  }
}

// src/Router/Order/createOrder.js
var createOrder = Router19();
createOrder.post("/", authenticateToken, async (req, res) => {
  try {
    const { payment_db_id } = req.body;
    const userId = req.user.userId;
    const payment = await Payment_modal_default.findOne({ where: { id: payment_db_id, userId } });
    if (!payment) {
      return res.status(404).json({ error: "Payment record not found" });
    }
    if (payment.status !== "SUCCESS") {
      return res.status(400).json({ error: "Order cannot be created. Payment status is not SUCCESS." });
    }
    let order = await order_default.findOne({ where: { payment_id: payment_db_id } });
    if (!order) {
      order = await order_default.create({
        userId,
        totalAmount: payment.total_amount,
        quantity: payment.courseIds ? payment.courseIds.length : 1,
        status: "completed",
        payment_id: payment_db_id
      });
      await issueInvoices();
    }
    const finalOrderData = await order_default.findOne({
      where: { orderId: order.orderId },
      include: [
        {
          model: User_modal_default,
          as: "user",
          attributes: ["name", "email", "userId"]
        },
        {
          model: Payment_modal_default,
          as: "payment"
        },
        {
          model: courses_modal_default,
          as: "ordered_courses",
          through: { attributes: [] }
          // Junction table ke attributes hide karne ke liye
        }
      ]
    });
    res.status(200).json({
      success: true,
      message: "Order details fetched successfully",
      order: (await ordersWithPaidRates([finalOrderData]))[0]
    });
  } catch (error) {
    console.error("\u274C Final Order Error:", error);
    res.status(500).json({ error: "Internal server error while fetching order details." });
  }
});
var createOrder_default = createOrder;

// src/Router/Order/getOrder.js
import { Router as Router20 } from "express";
var getOrder = Router20();
getOrder.get("/", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const orders = await order_default.findAll({
      include: [
        { model: User_modal_default, as: "user", attributes: ["name", "email", "userId"] },
        { model: Payment_modal_default, as: "payment" },
        { model: courses_modal_default, as: "ordered_courses", through: { attributes: [] } },
        { model: Invoice, as: "invoice", attributes: ["invoice_no"] }
      ],
      order: [["created_at", "DESC"]]
    });
    res.status(200).json({ success: true, count: orders.length, orders: await ordersWithPaidRates(orders) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var getOrder_default = getOrder;

// src/Router/Order/getSingleOrder.js
import { Router as Router21 } from "express";
var getSingleOrder = Router21();
getSingleOrder.get("/:id", async (req, res) => {
  try {
    const order = await order_default.findOne({
      where: { id: req.params.id },
      logging: console.log
    });
    res.status(200).json({ order });
  } catch (error) {
    console.error("\u274C Order fetch error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var getSingleOrder_default = getSingleOrder;

// src/Router/Payment/getUserPyement.js
import { Router as Router22 } from "express";
var getUserPayment = Router22();
getUserPayment.get("/", authenticateToken, async (req, res) => {
  try {
    const payments = await Payment_modal_default.findAll({
      where: { userId: req.user.userId },
      order: [["created_at", "DESC"]]
    });
    const paymentsWithCourses = await Promise.all(
      payments.map(async (payment) => {
        const courseIds = payment.courseIds || [];
        let courses2 = [];
        if (courseIds.length > 0) {
          courses2 = (await courses_modal_default.findAll({
            where: { id: courseIds },
            attributes: ["id", "course_name", "price", "image", "duration"]
          })).map((c) => c.toJSON());
        }
        return { ...payment.toJSON(), courses: courses2 };
      })
    );
    await applyPaidRates(paymentsWithCourses.map((p) => [p.id, p.courses]));
    await addInvoiceNumbers(paymentsWithCourses);
    res.status(200).json({ success: true, payment: paymentsWithCourses });
  } catch (error) {
    console.error("\u274C Payment fetch error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var getUserPyement_default = getUserPayment;

// src/Router/Payment/getPayment.js
import { Router as Router23 } from "express";
var getPayment = Router23();
getPayment.get("/", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const payments = await Payment_modal_default.findAll({
      include: [{ model: User_modal_default, as: "user", attributes: ["name", "email", "userId"] }],
      order: [["created_at", "DESC"]]
    });
    const paymentsWithCourses = await Promise.all(
      payments.map(async (payment) => {
        const courseIds = payment.courseIds || [];
        let courses2 = [];
        if (courseIds.length > 0) {
          courses2 = (await courses_modal_default.findAll({
            where: { id: courseIds },
            attributes: ["id", "course_name", "price", "image", "duration"]
          })).map((c) => c.toJSON());
        }
        return { ...payment.toJSON(), courses: courses2 };
      })
    );
    await applyPaidRates(paymentsWithCourses.map((p) => [p.id, p.courses]));
    await addInvoiceNumbers(paymentsWithCourses);
    res.status(200).json({ success: true, payment: paymentsWithCourses });
  } catch (error) {
    console.error("\u274C Payment fetch error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var getPayment_default = getPayment;

// src/Router/User/alluser.js
import { Router as Router24 } from "express";
var allUser = Router24();
allUser.get("/", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const users2 = await User_modal_default.findAll({ attributes: { exclude: ["password"] } });
    res.status(200).json({ users: users2 });
  } catch (error) {
    console.error("\u274C User fetch error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});
var alluser_default = allUser;

// src/Router/Payment/changePaymentStatus.js
import { Router as Router25 } from "express";

// src/service/notificationService.js
import { Op as Op4 } from "sequelize";

// src/service/webPush.js
import webpush from "web-push";
var env = (name) => (process.env[name] || "").trim();
var vapidPublicKey = () => env("VAPID_PUBLIC_KEY");
var pushReady = () => Boolean(env("VAPID_PUBLIC_KEY") && env("VAPID_PRIVATE_KEY") && env("VAPID_SUBJECT"));
var PushGone = class extends Error {
};
var PUSH_HOSTS = [/^(fcm|android)\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/, /\.push\.apple\.com$/];
function readSubscription(body) {
  const { endpoint, keys } = body?.subscription ?? body ?? {};
  const isKey = (v, max) => typeof v === "string" && v.length <= max && /^[A-Za-z0-9_-]+=*$/.test(v);
  if (typeof endpoint !== "string" || endpoint.length > 1e3 || !isKey(keys?.p256dh, 200) || !isKey(keys?.auth, 100)) return null;
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.port || !PUSH_HOSTS.some((host) => host.test(url.hostname))) return null;
  } catch {
    return null;
  }
  return { endpoint, p256dh: keys.p256dh, auth: keys.auth };
}
var activeSubscriptions = (where = {}) => AdminPushSubscription.findAll({
  where,
  include: [{ model: User_modal_default, as: "user", attributes: ["id"], where: { role: "admin" }, required: true }],
  order: [["id", "ASC"]]
});
var pushSubscriptionIds = async () => (await activeSubscriptions()).map((s) => s.id);
async function sendPush(subscriptionId, d, orderId) {
  if (!pushReady()) {
    console.warn("Browser alert not sent: the VAPID keys are not set");
    return null;
  }
  const [sub] = await activeSubscriptions({ id: subscriptionId });
  if (!sub) throw new PushGone("This browser is no longer subscribed");
  const payload = JSON.stringify({
    title: `${d.title} ${d.booking}`.slice(0, 120),
    body: [d.services, d.customer, `${d.amount}, visit: ${d.visit}`].join("\n").slice(0, 600),
    url: orderId ? `/booking/${orderId}` : "/notifications",
    tag: `${orderId ?? "test"}-${d.title}`.slice(0, 100)
  });
  try {
    const res = await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      payload,
      {
        vapidDetails: { subject: env("VAPID_SUBJECT"), publicKey: env("VAPID_PUBLIC_KEY"), privateKey: env("VAPID_PRIVATE_KEY") },
        TTL: 24 * 60 * 60,
        // a phone that is off gets it within a day
        urgency: "high",
        timeout: 15e3
      }
    );
    return String(res.statusCode);
  } catch (err) {
    if (err.statusCode === 404 || err.statusCode === 410) {
      await sub.destroy();
      throw new PushGone("This browser is no longer subscribed");
    }
    throw new Error(err.statusCode ? `The browser's push service answered ${err.statusCode}` : err.message);
  }
}

// src/service/notificationChannels.js
import { Op as Op3 } from "sequelize";

// src/service/whatsapp.js
var notifyPhones = () => {
  const phones = (process.env.NOTIFY_PHONE || "918285863367,917065867460").split(",").map((p) => p.replace(/\D/g, ""));
  return [...new Set(phones.filter(Boolean))];
};
var whatsappReady = () => Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
var oneLine = (value) => String(value || "-").replace(/\s+/g, " ").trim().slice(0, 200);
async function sendBookingUpdate(phone, d) {
  const version = process.env.WHATSAPP_API_VERSION || "v26.0";
  const res = await fetch(`https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    signal: AbortSignal.timeout(15e3),
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: phone,
      type: "template",
      template: {
        name: process.env.WHATSAPP_TEMPLATE || "booking_update",
        language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
        components: [{
          type: "body",
          parameters: [d.title, d.booking, d.customer, d.services, d.amount, d.visit].map((value) => ({ type: "text", text: oneLine(value) }))
        }]
      }
    })
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error?.message || `WhatsApp answered ${res.status}`);
  return body?.messages?.[0]?.id ?? null;
}

// src/service/telegram.js
var token = () => (process.env.TELEGRAM_BOT_TOKEN || "").trim();
var telegramChats = () => [...new Set((process.env.TELEGRAM_CHAT_ID || "").split(",").map((id) => id.trim()).filter((id) => /^-?\d{1,16}$/.test(id)))];
var telegramReady = () => Boolean(token() && telegramChats().length);
var oneLine2 = (value) => String(value || "-").replace(/\s+/g, " ").trim().slice(0, 200);
var HINTS = {
  401: "Telegram did not accept TELEGRAM_BOT_TOKEN",
  404: "Telegram did not accept TELEGRAM_BOT_TOKEN"
};
async function sendTelegramUpdate(chatId, d) {
  if (!token()) {
    console.warn("Telegram message not sent: TELEGRAM_BOT_TOKEN is not set");
    return null;
  }
  const title = oneLine2(d.title);
  const text2 = [
    title,
    `Booking: ${oneLine2(d.booking)}`,
    `Customer: ${oneLine2(d.customer)}`,
    `Service: ${oneLine2(d.services)}`,
    `Amount: ${oneLine2(d.amount)}`,
    `Visit: ${oneLine2(d.visit)}`
  ].join("\n");
  let res;
  try {
    res = await fetch(`https://api.telegram.org/bot${token()}/sendMessage`, {
      method: "POST",
      signal: AbortSignal.timeout(15e3),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: text2,
        entities: [{ type: "bold", offset: 0, length: title.length }],
        link_preview_options: { is_disabled: true }
      })
    });
  } catch (err) {
    throw new Error(String(err.message).replaceAll(token(), "***"));
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.ok) throw new Error(HINTS[res.status] || body?.description || `Telegram answered ${res.status}`);
  return String(body.result?.message_id ?? "");
}

// src/service/notificationChannels.js
var TELEGRAM = "tg:";
var PUSH = "push:";
var CHANNELS = {
  whatsapp: { label: "WhatsApp", ready: whatsappReady, keys: "WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID" },
  telegram: { label: "Telegram", ready: telegramReady, keys: "TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID" },
  push: { label: "Browser alerts", ready: pushReady, keys: "VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT" }
};
function channels() {
  const value = (process.env.NOTIFICATION_CHANNEL || "").toLowerCase();
  const chosen = value.replace("both", "whatsapp,telegram").replace("all", "whatsapp,telegram,push").split(",").map((c) => c.trim());
  const known = Object.keys(CHANNELS).filter((c) => chosen.includes(c));
  if (known.length) return known;
  return [whatsappReady() ? "whatsapp" : "telegram", ...pushReady() ? ["push"] : []];
}
var channelOf = (recipient) => recipient.startsWith(TELEGRAM) ? "telegram" : recipient.startsWith(PUSH) ? "push" : "whatsapp";
var recipientLabel = (recipient) => {
  const channel = channelOf(recipient);
  return channel === "whatsapp" ? `+${recipient}` : CHANNELS[channel].label;
};
var recipientReady = (recipient) => CHANNELS[channelOf(recipient)].ready();
var channelStatus = () => channels().map((name) => ({ name, ready: CHANNELS[name].ready() }));
var anyChannelReady = () => channelStatus().some((c) => c.ready);
async function recipients() {
  const list = [];
  for (const channel of channels()) {
    if (channel === "whatsapp") list.push(...notifyPhones());
    if (channel === "telegram") list.push(...telegramReady() ? telegramChats().map((id) => TELEGRAM + id) : [TELEGRAM]);
    if (channel === "push" && pushReady()) list.push(...(await pushSubscriptionIds()).map((id) => PUSH + id));
  }
  return list;
}
function sendTo(recipient, details, orderId) {
  const channel = channelOf(recipient);
  if (channel === "telegram") return sendTelegramUpdate(recipient.slice(TELEGRAM.length), details);
  if (channel === "push") return sendPush(Number(recipient.slice(PUSH.length)), details, orderId);
  return sendBookingUpdate(recipient, details);
}
function sendableWhere() {
  const any = [];
  if (telegramReady()) any.push({ phone: { [Op3.startsWith]: TELEGRAM } });
  if (pushReady()) any.push({ phone: { [Op3.startsWith]: PUSH } });
  if (whatsappReady()) any.push({ phone: { [Op3.notLike]: "%:%" } });
  return any.length ? { [Op3.or]: any } : null;
}
function warnIfNotReady() {
  for (const name of channels()) {
    const { label, ready, keys } = CHANNELS[name];
    if (!ready()) console.warn(`${label} booking messages are off: set ${keys} in .env`);
  }
}

// src/service/notificationService.js
var MAX_ATTEMPTS = 5;
var RETRY_EVERY_MS = 2 * 6e4;
var NOBODY = "-";
var TITLES = { booked: "New booking", completed: "Booking completed", cancelled: "Booking cancelled" };
var SLOT_LABEL = {
  "09:00-11:00": "9 AM to 11 AM",
  "11:00-13:00": "11 AM to 1 PM",
  "14:00-16:00": "2 PM to 4 PM",
  "16:00-18:00": "4 PM to 6 PM"
};
var visitText = (b) => {
  if (!b?.visit_date) return "Not scheduled yet";
  const day = (/* @__PURE__ */ new Date(`${b.visit_date}T00:00:00Z`)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return `${day}, ${SLOT_LABEL[b.visit_slot] ?? b.visit_slot}`;
};
async function notifyBooking(event, orderId, by) {
  try {
    const found = await order_default.findByPk(orderId, {
      include: [
        { model: User_modal_default, as: "user", attributes: ["name", "phone"] },
        { model: courses_modal_default, as: "ordered_courses", through: { attributes: [] } },
        { model: Booking, as: "booking" },
        { model: Invoice, as: "invoice" }
      ]
    });
    if (!found) return;
    const [order] = await ordersWithPaidRates([found]);
    const phone = order.booking?.phone || order.user?.phone;
    const details = {
      title: by ? `${TITLES[event]} by ${by}` : TITLES[event],
      booking: `#${order.orderId}`,
      customer: [order.user?.name, phone].filter(Boolean).join(", "),
      services: order.ordered_courses.map((s) => s.rate_label ? `${s.course_name} (${s.rate_label})` : s.course_name).join(", "),
      amount: `Rs ${Number(order.totalAmount).toLocaleString("en-IN")}`,
      visit: visitText(order.booking),
      invoice_no: order.invoice?.invoice_no ?? null
    };
    const to = (await recipients()).map((phone2) => ({ phone: phone2, status: recipientReady(phone2) ? "pending" : "off" }));
    const created = await sequelize_default.transaction(async (transaction) => {
      const [row, isNew] = await Notification.findOrCreate({
        where: { orderId: order.orderId, event },
        defaults: { phone: to[0]?.phone ?? NOBODY, details, status: to[0]?.status ?? "off" },
        transaction
      });
      if (!isNew) return [];
      return NotificationMessage.bulkCreate(
        to.map((message) => ({ notificationId: row.id, ...message })),
        { transaction }
      );
    });
    warnIfNotReady();
    await Promise.all(created.map((message) => deliver(message)));
  } catch (err) {
    console.error("Notification error:", err.message);
  }
}
async function deliver({ id, phone }) {
  if (!recipientReady(phone)) return;
  const [claimed] = await NotificationMessage.update({ status: "sending" }, { where: { id, status: "pending" } });
  if (!claimed) return;
  const row = await NotificationMessage.findByPk(id, { include: [{ model: Notification, as: "notification" }] });
  const attempts = row.attempts + 1;
  try {
    const message_id = await sendTo(row.phone, row.notification.details, row.notification.orderId);
    await row.update({ status: "sent", attempts, message_id, sent_at: /* @__PURE__ */ new Date(), error: null });
  } catch (err) {
    if (err instanceof PushGone) return row.destroy();
    console.error(`Message for booking #${row.notification.orderId} failed:`, err.message);
    await row.update({
      status: attempts >= MAX_ATTEMPTS ? "failed" : "pending",
      attempts,
      error: String(err.message).slice(0, 300)
    });
  }
}
function overallStatus(messages) {
  if (!messages.length) return "off";
  return ["failed", "off", "pending", "sending"].find((s) => messages.some((m) => m.status === s)) ?? "sent";
}
async function resend(notificationId) {
  if (!await Notification.count({ where: { id: notificationId } })) return null;
  const waiting = { notificationId, status: ["failed", "off", "pending"] };
  const total = await NotificationMessage.count({ where: { notificationId } });
  if (total && !await NotificationMessage.count({ where: waiting })) return null;
  const phones = await recipients();
  await NotificationMessage.destroy({ where: { ...waiting, phone: { [Op4.notIn]: phones } } });
  await NotificationMessage.bulkCreate(phones.map((phone) => ({ notificationId, phone, status: "off" })), { ignoreDuplicates: true });
  const ready = phones.filter(recipientReady);
  await NotificationMessage.update({ status: "pending", attempts: 0, error: null }, { where: { ...waiting, phone: ready } });
  const rows = await NotificationMessage.findAll({ where: { notificationId, status: "pending" }, attributes: ["id", "phone"] });
  await Promise.all(rows.map((row) => deliver(row)));
  return NotificationMessage.findAll({ where: { notificationId }, order: [["id", "ASC"]] });
}
async function addMissingMessages() {
  await sequelize_default.query(`
        INSERT INTO notification_messages ("notificationId", phone, status, attempts, error, message_id, sent_at, created_at, updated_at)
        SELECT n.id, n.phone, n.status, n.attempts, n.error, n.message_id, n.sent_at, n.created_at, n.updated_at
        FROM notifications n
        WHERE n.phone <> '-' AND NOT EXISTS (SELECT 1 FROM notification_messages m WHERE m."notificationId" = n.id)
        ON CONFLICT DO NOTHING`);
}
function startNotificationRetries() {
  warnIfNotReady();
  addMissingMessages().catch((err) => console.error("Notification upgrade error:", err.message));
  const run = async () => {
    const sendable = sendableWhere();
    if (!sendable) return;
    try {
      await NotificationMessage.update(
        { status: "pending" },
        { where: { status: "sending", updated_at: { [Op4.lt]: new Date(Date.now() - 5 * 6e4) } } }
      );
      const waiting = await NotificationMessage.findAll({ where: { status: "pending", ...sendable }, attributes: ["id", "phone"], order: [["id", "ASC"]], limit: 20 });
      for (const message of waiting) await deliver(message);
    } catch (err) {
      console.error("Notification retry error:", err.message);
    }
  };
  setInterval(run, RETRY_EVERY_MS).unref();
}

// src/service/commissionServices.js
var COMMISSION_PERCENT = { level1: 30, level2: 20 };
var percentOf = (amount, percent) => Math.round(Number(amount) * percent) / 100;
async function processCommission(buyerUserId, orderId, totalAmount) {
  const transaction = await sequelize_default.transaction();
  try {
    const buyer = await User_modal_default.findOne({
      where: { userId: buyerUserId },
      transaction
    });
    if (!buyer) throw new Error(`Buyer not found: ${buyerUserId}`);
    await ensureWallet(buyerUserId, transaction);
    if (!buyer.ref_by_id) {
      console.log(`\u2139\uFE0F No referral for buyer ${buyerUserId} \u2192 100% to admin`);
      await transaction.commit();
      return { message: "No referral, 100% to admin" };
    }
    const level1User = await User_modal_default.findOne({
      where: { id: buyer.ref_by_id },
      transaction
    });
    if (!level1User) {
      console.log(`\u26A0\uFE0F L1 referrer not found (id: ${buyer.ref_by_id})`);
      await transaction.commit();
      return { message: "L1 referrer not found, 100% to admin" };
    }
    await ensureWallet(level1User.userId, transaction);
    const level1Amount = percentOf(totalAmount, COMMISSION_PERCENT.level1);
    await Wallet_modal_default.increment("balance", {
      by: level1Amount,
      where: { userId: level1User.userId },
      transaction
    });
    await Commission_modal_default.create({
      userId: level1User.userId,
      // recipient
      buyerUserId,
      // buyer
      orderId,
      amount: level1Amount,
      percentage: COMMISSION_PERCENT.level1,
      level: 1,
      type: "level1"
    }, { transaction });
    if (level1User.ref_by_id) {
      const level2User = await User_modal_default.findOne({
        where: { id: level1User.ref_by_id },
        transaction
      });
      if (level2User) {
        await ensureWallet(level2User.userId, transaction);
        const level2Amount = percentOf(totalAmount, COMMISSION_PERCENT.level2);
        await Wallet_modal_default.increment("balance", {
          by: level2Amount,
          where: { userId: level2User.userId },
          transaction
        });
        await Commission_modal_default.create({
          userId: level2User.userId,
          buyerUserId,
          orderId,
          amount: level2Amount,
          percentage: COMMISSION_PERCENT.level2,
          level: 2,
          type: "level2"
        }, { transaction });
        console.log(`\u2705 L2 Commission: \u20B9${level2Amount} \u2192 ${level2User.userId} (${level2User.name})`);
      }
    }
    await transaction.commit();
    console.log(`\u{1F389} Commission processing complete for order #${orderId}`);
    return { message: "Commission processed successfully" };
  } catch (error) {
    await transaction.rollback();
    console.error("\u274C Commission processing error:", error.message);
    throw error;
  }
}
async function ensureWallet(userId, transaction) {
  const existing = await Wallet_modal_default.findOne({ where: { userId }, transaction });
  if (!existing) {
    await Wallet_modal_default.create({ userId, balance: 0 }, { transaction });
    console.log(`\u{1F4C1} Wallet created for: ${userId}`);
  }
}

// src/Router/Payment/changePaymentStatus.js
var changePaymentStatus = Router25();
changePaymentStatus.patch(
  "/:id",
  authenticateToken,
  allowRoles("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status: status2, failure_reason } = req.body;
      const payment = await Payment_modal_default.findByPk(id);
      if (!payment)
        return res.status(404).json({ error: "Payment not found" });
      const previousStatus = payment.status;
      payment.status = status2;
      if (failure_reason) payment.failure_reason = failure_reason;
      await payment.save();
      const orderStatus = status2 === "SUCCESS" ? "completed" : status2 === "FAILED" ? "cancelled" : "pending";
      const courseIds = payment.courseIds || [];
      let order = await order_default.findOne({ where: { payment_id: id } });
      if (!order) {
        order = await order_default.create({
          userId: payment.userId,
          totalAmount: payment.total_amount,
          quantity: courseIds.length,
          status: orderStatus,
          payment_id: id
        });
        if (courseIds.length > 0) {
          await OrderCourse_modal_default.bulkCreate(
            courseIds.map((cId) => ({
              orderId: order.orderId,
              courseId: cId
            }))
          );
        }
      } else {
        order.status = orderStatus;
        await order.save();
      }
      if (orderStatus === "completed") await issueInvoices();
      if (previousStatus === "SUCCESS" && orderStatus === "cancelled") {
        notifyBooking("cancelled", order.orderId, "admin");
      }
      if (status2 === "SUCCESS" && previousStatus !== "SUCCESS") {
        notifyBooking("booked", order.orderId);
        const existingComm = await Commission_modal_default.findOne({
          where: { orderId: order.orderId }
        });
        if (!existingComm) {
          try {
            await processCommission(
              payment.userId,
              order.orderId,
              payment.total_amount
            );
            console.log(`\u2705 Commission distributed for order ${order.orderId}`);
          } catch (err) {
            console.error("\u26A0\uFE0F Commission Error:", err.message);
          }
        } else {
          console.log(
            "\u2139\uFE0F Commission already exists for this order. Skipping."
          );
        }
      }
      const finalData = await order_default.findOne({
        where: { orderId: order.orderId },
        include: [
          {
            model: User_modal_default,
            as: "user",
            attributes: ["name", "email", "userId"]
          },
          { model: Payment_modal_default, as: "payment" },
          {
            model: courses_modal_default,
            as: "ordered_courses",
            through: { attributes: [] }
          }
        ]
      });
      res.json({ success: true, order: (await ordersWithPaidRates([finalData]))[0] });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);
var changePaymentStatus_default = changePaymentStatus;

// src/Router/Order/getUserOrder.js
import { Router as Router26 } from "express";
var getUserOrder = Router26();
getUserOrder.get("/", authenticateToken, async (req, res) => {
  try {
    const orders = await order_default.findAll({
      where: { userId: req.user.userId },
      include: [
        { model: Payment_modal_default, as: "payment" },
        { model: User_modal_default, as: "user", attributes: ["name", "email", "userId"] },
        { model: courses_modal_default, as: "ordered_courses", through: { attributes: [] } },
        { model: Invoice, as: "invoice", attributes: ["invoice_no"] }
      ],
      order: [["created_at", "DESC"]]
    });
    res.json({ success: true, count: orders.length, orders: await ordersWithPaidRates(orders) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});
var getUserOrder_default = getUserOrder;

// src/Router/Wallet/wallet.js
import { Router as Router27 } from "express";
var walletRouter = Router27();
walletRouter.get("/my-wallet", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    let wallet = await Wallet_modal_default.findOne({ where: { userId } });
    if (!wallet) {
      wallet = await Wallet_modal_default.create({ userId, balance: 0 });
    }
    const commissions = await Commission_modal_default.findAll({
      where: { userId },
      include: [
        {
          model: User_modal_default,
          as: "buyer",
          attributes: ["name", "email", "userId"]
        }
      ],
      order: [["created_at", "DESC"]]
    });
    const totalEarned = commissions.reduce((sum, c) => sum + parseFloat(c.amount), 0);
    const level1Total = commissions.filter((c) => c.level === 1).reduce((sum, c) => sum + parseFloat(c.amount), 0);
    const level2Total = commissions.filter((c) => c.level === 2).reduce((sum, c) => sum + parseFloat(c.amount), 0);
    res.json({
      success: true,
      wallet: {
        balance: parseFloat(wallet.balance),
        totalEarned: parseFloat(totalEarned.toFixed(2)),
        level1Earnings: parseFloat(level1Total.toFixed(2)),
        level2Earnings: parseFloat(level2Total.toFixed(2))
      },
      commissionPercent: COMMISSION_PERCENT,
      // Totals above cover everything; only the latest are listed.
      transactions: commissions.slice(0, 20)
    });
  } catch (err) {
    console.error("Wallet error:", err);
    res.status(500).json({ error: err.message });
  }
});
var wallet_default = walletRouter;

// src/Router/User/adminWallet.js
import { Router as Router28 } from "express";
var adminWalletRouter = Router28();
adminWalletRouter.get("/all-wallets", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const wallets = await Wallet_modal_default.findAll({
      include: [
        {
          model: User_modal_default,
          as: "user",
          // ← FIX
          attributes: ["name", "email", "userId", "phone"]
        }
      ],
      order: [["balance", "DESC"]]
    });
    res.json({ success: true, wallets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
adminWalletRouter.get("/all-commissions", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const paymentPage = parseInt(req.query.paymentPage) || 1;
    const summaryPage = parseInt(req.query.summaryPage) || 1;
    const limit = 15;
    const commissions = await Commission_modal_default.findAll({
      include: [
        { model: User_modal_default, as: "recipient", attributes: ["name", "email", "userId"] },
        { model: User_modal_default, as: "buyer", attributes: ["name", "email", "userId"] }
      ],
      order: [["created_at", "DESC"]]
    });
    const totalPaid = commissions.reduce((sum, c) => sum + parseFloat(c.amount || 0), 0);
    const totalPayments = await Payment_modal_default.sum("total_amount", { where: { status: "SUCCESS" } }) || 0;
    const adminProfit = totalPayments - totalPaid;
    const { count: totalPaymentCount, rows: payments } = await Payment_modal_default.findAndCountAll({
      include: [{ model: User_modal_default, as: "user", attributes: ["name", "email", "userId", "phone"] }],
      order: [["created_at", "DESC"]],
      limit,
      offset: (paymentPage - 1) * limit
    });
    const allPaymentsForSummary = await Payment_modal_default.findAll({
      attributes: ["userId", "total_amount", "status"],
      include: [{ model: User_modal_default, as: "user", attributes: ["name", "email", "userId"] }]
    });
    const userSummaryMap = {};
    allPaymentsForSummary.forEach((p) => {
      const uid = p.userId;
      if (!userSummaryMap[uid]) {
        userSummaryMap[uid] = {
          userId: uid,
          name: p.user?.name ?? "Unknown",
          email: p.user?.email ?? "",
          totalPaid: 0,
          successCount: 0,
          failedCount: 0,
          pendingCount: 0
        };
      }
      if (p.status === "SUCCESS") {
        userSummaryMap[uid].totalPaid += parseFloat(p.total_amount || 0);
        userSummaryMap[uid].successCount++;
      } else if (p.status === "FAILED") {
        userSummaryMap[uid].failedCount++;
      } else {
        userSummaryMap[uid].pendingCount++;
      }
    });
    const allUserSummary = Object.values(userSummaryMap).sort((a, b) => b.totalPaid - a.totalPaid);
    const totalSummaryCount = allUserSummary.length;
    const paginatedUserSummary = allUserSummary.slice(
      (summaryPage - 1) * limit,
      summaryPage * limit
    );
    const wallets = await Wallet_modal_default.findAll({
      include: [{ model: User_modal_default, as: "user", attributes: ["name", "email", "userId", "phone"] }],
      order: [["balance", "DESC"]]
    });
    res.json({
      success: true,
      summary: {
        totalCommissionPaid: parseFloat(totalPaid.toFixed(2)),
        totalRevenue: parseFloat(String(totalPayments)),
        adminProfit: parseFloat(adminProfit.toFixed(2))
      },
      commissions,
      wallets,
      // Paginated
      payments,
      paymentMeta: {
        total: totalPaymentCount,
        page: paymentPage,
        totalPages: Math.ceil(totalPaymentCount / limit),
        limit
      },
      userSummary: paginatedUserSummary,
      summaryMeta: {
        total: totalSummaryCount,
        page: summaryPage,
        totalPages: Math.ceil(totalSummaryCount / limit),
        limit
      }
    });
  } catch (err) {
    console.error("\u274C Commission fetch error:", err);
    res.status(500).json({ error: err.message });
  }
});
adminWalletRouter.get("/user-wallet/:userId", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const { userId } = req.params;
    const wallet = await Wallet_modal_default.findOne({
      where: { userId },
      include: [{ model: User_modal_default, as: "user", attributes: ["name", "email", "userId", "phone"] }]
    });
    const commissions = await Commission_modal_default.findAll({
      where: { userId },
      include: [
        { model: User_modal_default, as: "buyer", attributes: ["name", "email", "userId"] }
      ],
      order: [["created_at", "DESC"]]
    });
    const totalEarned = commissions.reduce((sum, c) => sum + parseFloat(c.amount || 0), 0);
    res.json({
      success: true,
      wallet: wallet ? { balance: parseFloat(wallet.balance), user: wallet.user } : { balance: 0 },
      totalEarned: parseFloat(totalEarned.toFixed(2)),
      commissions
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
var adminWallet_default = adminWalletRouter;

// src/Router/Contact/getAllTickets.js
import { Router as Router29 } from "express";

// src/Modal/Contact.modal.js
import { DataTypes as DataTypes16 } from "sequelize";
var Contact = sequelize_default.define("contacts", {
  ticket_id: {
    type: DataTypes16.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes16.STRING,
    allowNull: false
  },
  subject: {
    type: DataTypes16.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes16.ENUM("open", "closed"),
    defaultValue: "open"
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "tickets"
});
User_modal_default.hasMany(Contact, { foreignKey: "userId", sourceKey: "userId" });
Contact.belongsTo(User_modal_default, { foreignKey: "userId", targetKey: "userId" });
var Contact_modal_default = Contact;

// src/Router/Contact/getAllTickets.js
var getAllTickets = Router29();
getAllTickets.get("/", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const tickets = await Contact_modal_default.findAll({
      include: [{ model: User_modal_default, attributes: ["name", "email"] }],
      order: [["created_at", "DESC"]]
    });
    res.status(200).json({ success: true, tickets });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var getAllTickets_default = getAllTickets;

// src/Router/Contact/updateTicket.js
import { Router as Router30 } from "express";
var updateTicketStatus = Router30();
updateTicketStatus.patch("/:id", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const { status: status2 } = req.body;
    if (!["open", "closed"].includes(status2)) {
      return res.status(400).json({ success: false, message: "Invalid status. Use 'open' or 'closed'" });
    }
    await Contact_modal_default.update({ status: status2 }, { where: { ticket_id: req.params.id } });
    res.json({ success: true, message: `Ticket ${status2 === "closed" ? "resolved" : "reopened"} successfully` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var updateTicket_default = updateTicketStatus;

// src/Router/Contact/ticketChat.js
import { Router as Router31 } from "express";

// src/Modal/TicketMessage.modal.js
import { DataTypes as DataTypes17 } from "sequelize";
var TicketMessage = sequelize_default.define("ticket_messages", {
  id: {
    type: DataTypes17.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ticket_id: {
    type: DataTypes17.INTEGER,
    allowNull: false
  },
  senderId: {
    type: DataTypes17.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes17.TEXT,
    allowNull: false
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  tableName: "ticket_messages"
});
Contact_modal_default.hasMany(TicketMessage, { foreignKey: "ticket_id" });
TicketMessage.belongsTo(Contact_modal_default, { foreignKey: "ticket_id" });
TicketMessage.belongsTo(User_modal_default, { foreignKey: "senderId", targetKey: "userId", as: "sender" });
var TicketMessage_modal_default = TicketMessage;

// src/Router/Contact/ticketChat.js
var ticketChat = Router31();
ticketChat.get("/:ticketId", authenticateToken, async (req, res) => {
  try {
    const messages = await TicketMessage_modal_default.findAll({
      where: { ticket_id: req.params.ticketId },
      include: [
        { model: User_modal_default, as: "sender", attributes: ["name", "role"] },
        { model: Contact_modal_default, attributes: ["subject", "status", "created_at"] }
      ],
      order: [["created_at", "ASC"]]
    });
    const ticketInfo = await Contact_modal_default.findByPk(req.params.ticketId);
    res.json({
      success: true,
      messages,
      ticket: ticketInfo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var ticketChat_default = ticketChat;

// src/Router/Contact/ticketChatPost.js
import { Router as Router32 } from "express";
var ticketChatPost = Router32();
ticketChatPost.post("/", authenticateToken, async (req, res) => {
  try {
    const { ticket_id, message } = req.body;
    const ticket = await Contact_modal_default.findByPk(ticket_id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found" });
    }
    if (ticket.status === "closed") {
      return res.status(400).json({ success: false, message: "Ticket is closed" });
    }
    const newMessage = await TicketMessage_modal_default.create({
      ticket_id,
      senderId: req.user.userId,
      message
    });
    const messagePayload = {
      id: newMessage.id,
      ticket_id: String(ticket_id),
      message: newMessage.message,
      sender: { role: req.user.role },
      // ✅ created_at fix - Sequelize createdAt ko created_at naam se bhejo
      created_at: newMessage.created_at || newMessage.createdAt || (/* @__PURE__ */ new Date()).toISOString()
    };
    req.io.to(String(ticket_id)).emit("receive_message", messagePayload);
    res.json({ success: true, data: messagePayload });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var ticketChatPost_default = ticketChatPost;

// src/Router/Contact/createTicket.js
import { Router as Router33 } from "express";
var createTickets = Router33();
createTickets.post("/", authenticateToken, async (req, res) => {
  try {
    const { subject, message } = req.body;
    const ticket = await Contact_modal_default.create({
      userId: req.user.userId,
      subject
    });
    await TicketMessage_modal_default.create({
      ticket_id: ticket.ticket_id,
      senderId: req.user.userId,
      message
    });
    res.status(201).json({ success: true, ticket });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var createTicket_default = createTickets;

// src/Router/Contact/userTicket.js
import { Router as Router34 } from "express";
var userTickets = Router34();
userTickets.get("/", authenticateToken, async (req, res) => {
  try {
    const tickets = await Contact_modal_default.findAll({
      where: { userId: req.user.userId },
      order: [["created_at", "DESC"]]
    });
    res.json({ success: true, tickets });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var userTicket_default = userTickets;

// src/Router/Payment/verifyPayment.js
import { Router as Router35 } from "express";

// src/service/completePayment.js
var paymentIdFromOrder = (cashfreeOrderId) => Number(/^ORDER_(\d{1,9})_\d+$/.exec(String(cashfreeOrderId))?.[1]) || null;
async function completePayment(paymentId, cfPaymentId) {
  const { order, isNew } = await sequelize_default.transaction(async (transaction) => {
    const payment = await Payment_modal_default.findByPk(paymentId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!payment) return {};
    const existing = await order_default.findOne({ where: { payment_id: payment.id }, transaction });
    if (existing && existing.status !== "pending") return { order: existing, isNew: false };
    await payment.update(
      { status: "SUCCESS", payment_id: String(cfPaymentId), failure_reason: null },
      { transaction }
    );
    if (existing) {
      return { order: await existing.update({ status: "completed" }, { transaction }), isNew: true };
    }
    const courseIds = payment.courseIds || [];
    const created = await order_default.create({
      userId: payment.userId,
      totalAmount: payment.total_amount,
      quantity: courseIds.length,
      status: "completed",
      payment_id: payment.id
    }, { transaction });
    if (courseIds.length > 0) {
      await OrderCourse_modal_default.bulkCreate(
        courseIds.map((courseId) => ({ orderId: created.orderId, courseId })),
        { transaction }
      );
      const inCart = { userId: payment.userId, course_id: courseIds.map(Number) };
      await Cart_modal_default.destroy({ where: inCart, transaction });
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

// config/cashfree.js
import { Cashfree, CFEnvironment } from "cashfree-pg";
var cashfreeInstance = new Cashfree(
  process.env.CASHFREE_ENV === "PRODUCTION" ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX,
  process.env.CASHFREE_APP_ID,
  process.env.CASHFREE_SECRET_KEY
);

// src/Router/Payment/verifyPayment.js
var verifyPayment = Router35();
verifyPayment.post("/", authenticateToken, async (req, res) => {
  try {
    const { order_id, payment_db_id } = req.body;
    const payment = await Payment_modal_default.findByPk(payment_db_id);
    if (!payment || payment.userId !== req.user.userId || paymentIdFromOrder(order_id) !== payment.id) {
      return res.status(404).json({ error: "Record not found" });
    }
    const response = await cashfreeInstance.PGOrderFetchPayments(order_id);
    const paymentData = response.data.find(
      (p) => p.payment_status === "SUCCESS"
    );
    if (!paymentData) {
      return res.status(400).json({ success: false, message: "Payment not completed" });
    }
    const order = await completePayment(payment.id, paymentData.cf_payment_id);
    res.json({
      success: true,
      message: "Order placed successfully",
      order_id: order.orderId,
      invoice_no: (await Invoice.findByPk(order.orderId))?.invoice_no ?? null
    });
  } catch (error) {
    const errMsg = error.response?.data?.message || error.message;
    console.error("\u274C Verify Payment Error:", errMsg);
    res.status(500).json({ error: errMsg });
  }
});
var verifyPayment_default = verifyPayment;

// src/Router/Payment/webhookPayment.js
import { Router as Router36 } from "express";
var webhookPayment = Router36();
webhookPayment.post("/", async (req, res) => {
  let event;
  try {
    const rawBody = req.body.toString("utf8");
    cashfreeInstance.PGVerifyWebhookSignature(
      req.headers["x-webhook-signature"],
      rawBody,
      req.headers["x-webhook-timestamp"]
    );
    event = JSON.parse(rawBody);
  } catch (err) {
    console.error("\u274C Webhook signature verification failed:", err.message);
    return res.status(400).json({ error: "Invalid webhook signature" });
  }
  try {
    const paymentId = paymentIdFromOrder(event?.data?.order?.order_id);
    const paymentData = event?.data?.payment;
    if (paymentId && event.type === "PAYMENT_SUCCESS_WEBHOOK") {
      const order = await completePayment(paymentId, paymentData?.cf_payment_id);
      if (!order) console.error("Webhook: no payment record for", event.data.order.order_id);
    }
    if (paymentId && event.type === "PAYMENT_FAILED_WEBHOOK") {
      await Payment_modal_default.update(
        { status: "FAILED", failure_reason: String(paymentData?.payment_message || "Payment failed").slice(0, 255) },
        { where: { id: paymentId, status: "PENDING" } }
      );
    }
    res.status(200).json({ received: true });
  } catch (error) {
    console.error("\u274C Webhook Error:", error.message);
    res.status(500).json({ error: "Webhook failed" });
  }
});
var webhookPayment_default = webhookPayment;

// src/Router/Withdraw/withdraw.get.js
import { Router as Router37 } from "express";

// src/Modal/Withdraw.modal.js
import { DataTypes as DataTypes18 } from "sequelize";
var Withdrawal = sequelize_default.define("withdrawals", {
  id: {
    type: DataTypes18.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes18.STRING,
    allowNull: false
  },
  amount: {
    type: DataTypes18.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes18.ENUM("PENDING", "SUCCESS", "REJECTED"),
    defaultValue: "PENDING"
  },
  transactionId: {
    type: DataTypes18.STRING,
    // Admin jab payment karega tab fill karega
    allowNull: true
  },
  remarks: {
    type: DataTypes18.STRING,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  tableName: "withdrawals"
});
var Withdraw_modal_default = Withdrawal;

// src/Router/Withdraw/withdraw.get.js
var withdrawalRouterGet = Router37();
withdrawalRouterGet.get("/", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    const history = await Withdraw_modal_default.findAll({
      order: [["created_at", "DESC"]]
    });
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
var withdraw_get_default = withdrawalRouterGet;

// src/Router/Withdraw/withdraw.post.js
import { Router as Router38 } from "express";
var withdrawalRouterPost = Router38();
withdrawalRouterPost.post("/", authenticateToken, async (req, res) => {
  const transaction = await sequelize_default.transaction();
  try {
    const { userId } = req.user;
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }
    const wallet = await Wallet_modal_default.findOne({ where: { userId }, transaction });
    if (!wallet || parseFloat(wallet.balance) < parseFloat(amount)) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: "Insufficient balance in wallet" });
    }
    await wallet.decrement("balance", { by: amount, transaction });
    const request = await Withdraw_modal_default.create({
      userId,
      amount,
      status: "PENDING"
    }, { transaction });
    await transaction.commit();
    res.json({ success: true, message: "Withdrawal request submitted", data: request });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ success: false, error: error.message });
  }
});
var withdraw_post_default = withdrawalRouterPost;

// src/Router/Withdraw/withdraw.patch.js
import { Router as Router39 } from "express";
var withdrawalRouterPatch = Router39();
withdrawalRouterPatch.patch("/:id", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    const { id } = req.params;
    const { status: status2, transactionId, remarks } = req.body;
    const allowedStatuses = ["PENDING", "SUCCESS", "REJECTED"];
    if (status2 && !allowedStatuses.includes(status2)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }
    const withdrawal = await Withdraw_modal_default.findByPk(id);
    if (!withdrawal) {
      return res.status(404).json({ success: false, message: "Withdrawal request not found." });
    }
    const updateData = {};
    if (status2 !== void 0) updateData.status = status2;
    if (transactionId !== void 0) updateData.transactionId = transactionId;
    if (remarks !== void 0) updateData.remarks = remarks;
    await withdrawal.update(updateData);
    res.json({
      success: true,
      message: "Withdrawal status updated successfully.",
      withdrawal
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
var withdraw_patch_default = withdrawalRouterPatch;

// src/Router/Withdraw/withdraw.user.get.js
import { Router as Router40 } from "express";
var withdrawalUserRouterGet = Router40();
withdrawalUserRouterGet.get("/", authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const history = await Withdraw_modal_default.findAll({
      where: { userId },
      order: [["created_at", "DESC"]]
    });
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
var withdraw_user_get_default = withdrawalUserRouterGet;

// src/Router/Payment/createPayment.js
import { Router as Router41 } from "express";
var createPayment = Router41();
createPayment.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const userId = req.user.userId;
    const courseIds = [...new Set((Array.isArray(req.body.courseIds) ? req.body.courseIds : []).map(String))];
    if (!phone || courseIds.length === 0 || !courseIds.every((id) => /^\d{1,9}$/.test(id))) {
      return res.status(400).json({ error: "Services and phone are required" });
    }
    const services = await courses_modal_default.findAll({ where: { id: courseIds }, attributes: ["id", "course_name", "price"], include: [withRates] });
    if (services.length !== courseIds.length) {
      return res.status(409).json({ error: "A service in your cart is no longer available. Please update your cart." });
    }
    const lines = services.map((service) => ({ service, chosen: priceFor(service, req.body.rateIds?.[service.id]) }));
    const missing = lines.find((l) => !l.chosen);
    if (missing) {
      return res.status(409).json({ error: `Choose a rate for ${missing.service.course_name} in your cart.` });
    }
    const total_amount = lines.reduce((sum, l) => sum + l.chosen.price, 0);
    if (!(total_amount > 0)) {
      return res.status(409).json({ error: "This booking cannot be paid online. Please contact us." });
    }
    if (Number(req.body.total_amount) !== total_amount) {
      return res.status(409).json({ error: "The price has changed. Please refresh the page and check the new total." });
    }
    const paymentRecord = await sequelize_default.transaction(async (transaction) => {
      const payment = await Payment_modal_default.create({
        userId,
        total_amount,
        courseIds,
        status: "PENDING"
      }, { transaction });
      await PaymentRate.bulkCreate(lines.map(({ service, chosen }) => ({
        payment_id: payment.id,
        course_id: service.id,
        label: chosen.rate?.label ?? null,
        price: chosen.price
      })), { transaction });
      return payment;
    });
    const request = {
      order_amount: total_amount,
      order_currency: "INR",
      order_id: `ORDER_${paymentRecord.id}_${Date.now()}`,
      customer_details: {
        customer_id: userId.toString(),
        customer_name: name || "Customer",
        customer_email: email || "test@gmail.com",
        customer_phone: phone.toString()
      },
      order_meta: {
        return_url: `https://dm-advancetech.com/payment-status?order_id={order_id}`,
        notify_url: process.env.CASHFREE_WEBHOOK_URL || "https://server.dm-advancetech.com/payment-webhook"
      }
    };
    const response = await cashfreeInstance.PGCreateOrder(request);
    await paymentRecord.update({ payment_id: response.data.order_id });
    res.status(200).json({
      success: true,
      payment_session_id: response.data.payment_session_id,
      order_id: response.data.order_id,
      payment_db_id: paymentRecord.id
    });
  } catch (error) {
    const errMsg = error.response?.data?.message || error.message;
    console.error("\u274C Cashfree Error:", errMsg);
    res.status(500).json({ error: errMsg });
  }
});
var createPayment_default = createPayment;

// src/Router/Order/getOrderForInvoice.js
import { Router as Router42 } from "express";
var getOrderForInvoice = Router42();
getOrderForInvoice.get("/:orderId", authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await order_default.findOne({
      where: { orderId },
      include: [
        {
          model: User_modal_default,
          as: "user",
          attributes: ["name", "email", "phone"]
        },
        {
          model: Payment_modal_default,
          as: "payment",
          attributes: ["total_amount", "status", "created_at"]
        },
        {
          model: courses_modal_default,
          as: "ordered_courses",
          through: { attributes: [] },
          attributes: ["id", "category_id", "course_name", "price"]
        }
      ]
    });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    const isAdmin = req.user.role === "admin";
    if (!isAdmin && order.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }
    let invoice = await Invoice.findByPk(order.orderId);
    if (!invoice && order.status === "completed") {
      await issueInvoices();
      invoice = await Invoice.findByPk(order.orderId);
    }
    const [{ ordered_courses }] = await ordersWithPaidRates([order]);
    const totalAmount = Number(order.totalAmount ?? 0);
    const GST_RATE = 0.18;
    const baseAmount = Math.round(totalAmount / (1 + GST_RATE));
    const gstAmount = totalAmount - baseAmount;
    res.json({
      success: true,
      data: {
        orderId: order.orderId,
        invoice_no: invoice?.invoice_no ?? null,
        created_at: order.created_at ?? order.createdAt,
        status: order.payment?.status ?? "paid",
        user: {
          name: order.user?.name ?? "",
          email: order.user?.email ?? "",
          phone: order.user?.phone ?? ""
        },
        ordered_courses: (ordered_courses ?? []).map((c) => ({
          id: c.id,
          course_name: c.course_name,
          rate_label: c.rate_label ?? null,
          price: Number(c.price),
          category_id: c.category_id
        })),
        subtotal: baseAmount,
        // GST-exclusive
        gstAmount,
        // sirf GST
        totalAmount
        // final paid (GST included)
      }
    });
  } catch (error) {
    console.error("\u274C Invoice Order Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});
var getOrderForInvoice_default = getOrderForInvoice;

// src/Router/Booking/bookings.js
import { Router as Router43 } from "express";

// middleware/uploadWorkPhoto.js
import multer2 from "multer";
import { v2 as cloudinary2 } from "cloudinary";
var TYPES = ["image/jpeg", "image/png", "image/webp"];
var receive = multer2({
  storage: multer2.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, TYPES.includes(file.mimetype))
}).single("photo");
var receiveWorkPhoto = (req, res, next) => receive(req, res, (err) => {
  if (err) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "The photo must be under 5 MB" : "Photo upload failed";
    return res.status(400).json({ success: false, message });
  }
  if (!req.file) return res.status(400).json({ success: false, message: "Choose a JPG, PNG or WebP photo" });
  next();
});
var saveWorkPhoto = (buffer) => new Promise((resolve, reject) => {
  cloudinary2.uploader.upload_stream(
    {
      folder: "work-photos",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto" }]
    },
    (err, result) => err ? reject(err) : resolve(result)
  ).end(buffer);
});
var deleteWorkPhoto = (publicId) => cloudinary2.uploader.destroy(publicId);

// src/service/bookingService.js
var BookingError = class extends Error {
  constructor(status2, message) {
    super(message);
    this.status = status2;
  }
};
var BOOKINGS_START = new Date(process.env.BOOKINGS_START || "2026-12-23T13:11:00+05:30");
var isOldOrder = (order) => new Date(order.created_at) < BOOKINGS_START;
var SLOTS = ["09:00-11:00", "11:00-13:00", "14:00-16:00", "16:00-18:00"];
var MAX_DAYS_AHEAD = 60;
var indiaDay = (offset = 0) => new Date(Date.now() + offset * 864e5).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
var text = (value) => typeof value === "string" ? value.trim() : "";
function readDateAndSlot(body, minDay) {
  const date = text(body?.date);
  const slot = text(body?.slot);
  const parsed = /* @__PURE__ */ new Date(`${date}T00:00:00Z`);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
  if (!valid) throw new BookingError(400, "Choose a valid date");
  if (date < indiaDay(minDay) || date > indiaDay(MAX_DAYS_AHEAD)) {
    throw new BookingError(400, `Choose a date within the next ${MAX_DAYS_AHEAD} days`);
  }
  if (parsed.getUTCDay() === 0) throw new BookingError(400, "We are closed on Sundays. Please choose another day.");
  if (!SLOTS.includes(slot)) throw new BookingError(400, "Choose an arrival time");
  return { visit_date: date, visit_slot: slot };
}
function readVisit(body) {
  const visit = readDateAndSlot(body, 1);
  const address = text(body.address);
  const phone = text(body.phone);
  const notes = text(body.notes);
  if (address.length < 10 || address.length > 400) throw new BookingError(400, "Enter the full address");
  if (!/^[0-9+ ]{10,16}$/.test(phone)) throw new BookingError(400, "Enter a valid phone number");
  if (notes.length > 300) throw new BookingError(400, "Notes must be under 300 characters");
  return { ...visit, address, phone, notes: notes || null };
}
var include = (detail) => [
  { model: User_modal_default, as: "user", attributes: ["userId", "name", "email", "phone"] },
  { model: Payment_modal_default, as: "payment", attributes: ["payment_method", "payment_id"] },
  { model: Invoice, as: "invoice", attributes: ["invoice_no"] },
  { model: courses_modal_default, as: "ordered_courses", through: { attributes: [] } },
  {
    model: Booking,
    as: "booking",
    include: [
      { model: User_modal_default, as: "employee", attributes: ["userId", "name", "phone"] },
      ...detail ? [
        { model: BookingEvent, as: "events", separate: true, order: [["id", "ASC"]] },
        { model: BookingPhoto, as: "photos", separate: true, order: [["id", "ASC"]] }
      ] : []
    ]
  }
];
var statusOf = (order, booking) => isOldOrder(order) ? "closed" : order.status === "cancelled" ? "cancelled" : booking?.status ?? "needs_schedule";
async function presentAll(orders, viewer) {
  const services = orders.map((o) => o.ordered_courses.map((s) => s.toJSON()));
  await applyPaidRates(orders.map((o, i) => [o.payment_id, services[i]]));
  return orders.map((o, i) => present(o, services[i], viewer));
}
function present(order, orderedServices, viewer) {
  const b = order.booking;
  const forEmployee = viewer.role === "employee" && order.userId !== viewer.userId;
  const services = orderedServices.map((s) => ({
    id: s.id,
    course_name: s.course_name,
    description: s.description,
    image: s.image,
    duration: s.duration,
    lesson: s.lesson,
    category_id: s.category_id,
    rate_label: s.rate_label ?? null,
    ...forEmployee ? {} : { price: s.price }
  }));
  const shared = {
    orderId: order.orderId,
    status: statusOf(order, b),
    paymentStatus: order.status,
    created_at: order.created_at,
    services,
    customer: { userId: order.userId, name: order.user?.name ?? "" },
    visit: b?.visit_date ? { date: b.visit_date, slot: b.visit_slot, address: b.address, phone: b.phone, notes: b.notes ?? "" } : null,
    employee: b?.employee ?? null,
    events: [
      { status: "needs_schedule", at: order.created_at },
      ...(b?.events ?? []).map((e) => ({ status: e.status, at: e.created_at }))
    ],
    photos: (b?.photos ?? []).map((p) => ({ id: String(p.id), kind: p.kind, url: p.url, at: p.created_at }))
  };
  if (forEmployee) return shared;
  return {
    ...shared,
    totalAmount: order.totalAmount,
    payment: order.payment,
    invoice_no: order.invoice?.invoice_no ?? null,
    customer: { ...shared.customer, email: order.user?.email, phone: order.user?.phone },
    order: {
      orderId: order.orderId,
      invoice_no: order.invoice?.invoice_no ?? null,
      created_at: order.created_at,
      status: order.status,
      totalAmount: order.totalAmount,
      ordered_courses: services,
      user: order.user
    }
  };
}
async function listBookings(viewer, scope) {
  if (!["mine", "assigned", "all"].includes(scope)) throw new BookingError(400, "Unknown list");
  const needsRole = { assigned: "employee", all: "admin" }[scope];
  if (needsRole && viewer.role !== needsRole) throw new BookingError(403, "Access denied");
  const where = {
    mine: { userId: viewer.userId },
    assigned: { "$booking.employeeUserId$": viewer.userId },
    all: {}
  }[scope];
  const orders = await order_default.findAll({ where, include: include(false), order: [["created_at", "DESC"]] });
  return presentAll(orders, viewer);
}
var parseId = (value) => {
  if (!/^\d{1,9}$/.test(String(value))) throw new BookingError(404, "Booking not found");
  return Number(value);
};
var canView = (viewer, order, booking) => viewer.role === "admin" || order.userId === viewer.userId || viewer.role === "employee" && booking?.employeeUserId === viewer.userId;
async function getBooking(viewer, id) {
  const order = await order_default.findByPk(parseId(id), { include: include(true) });
  if (!order || !canView(viewer, order, order.booking)) throw new BookingError(404, "Booking not found");
  return (await presentAll([order], viewer))[0];
}
function changeBooking(viewer, id, as, work) {
  const orderId = parseId(id);
  return sequelize_default.transaction(async (transaction) => {
    const order = await order_default.findByPk(orderId, { transaction, lock: transaction.LOCK.UPDATE });
    const booking = order && (await Booking.findByPk(orderId, { transaction }) ?? Booking.build({ orderId }));
    const allowed = order && {
      owner: order.userId === viewer.userId,
      assignee: viewer.role === "employee" && booking.employeeUserId === viewer.userId,
      admin: viewer.role === "admin"
    }[as];
    if (!allowed) throw new BookingError(404, "Booking not found");
    if (isOldOrder(order)) throw new BookingError(409, "Visits cannot be booked for this old order");
    if (order.status !== "completed") throw new BookingError(409, "This booking is not paid");
    const moveTo = async (status2, fields = {}) => {
      const changed = booking.status !== status2 || status2 === "requested";
      await booking.set({ ...fields, status: status2 }).save({ transaction });
      if (changed) await BookingEvent.create({ orderId, status: status2, byUserId: viewer.userId }, { transaction });
    };
    return work({ booking, moveTo, transaction });
  });
}

// src/Router/Booking/handle.js
var handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err instanceof BookingError) return res.status(err.status).json({ success: false, message: err.message });
    console.error("Booking error:", err);
    res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
  }
};

// src/Router/Booking/bookings.js
var bookings = Router43();
bookings.use(authenticateToken);
var MAX_PHOTOS_PER_KIND = 5;
bookings.get("/", handle(async (req, res) => {
  res.json({ success: true, bookings: await listBookings(req.user, req.query.scope ?? "mine") });
}));
bookings.get("/:orderId", handle(async (req, res) => {
  res.json({ success: true, booking: await getBooking(req.user, req.params.orderId) });
}));
bookings.put("/:orderId/visit", handle(async (req, res) => {
  const visit = readVisit(req.body);
  await changeBooking(req.user, req.params.orderId, "owner", async ({ booking, moveTo }) => {
    if (!["needs_schedule", "requested", "confirmed"].includes(booking.status)) {
      throw new BookingError(409, "The visit can no longer be changed");
    }
    await moveTo("requested", { ...visit, employeeUserId: null });
  });
  res.json({ success: true });
}));
bookings.put("/:orderId/cancel", handle(async (req, res) => {
  await changeBooking(req.user, req.params.orderId, "owner", async ({ booking, moveTo }) => {
    if (!["needs_schedule", "requested", "confirmed"].includes(booking.status)) {
      throw new BookingError(409, "This booking can no longer be cancelled here. Please call us.");
    }
    await moveTo("cancelled");
  });
  notifyBooking("cancelled", Number(req.params.orderId), "customer");
  res.json({ success: true });
}));
bookings.put("/:orderId/confirm", allowRoles("admin"), handle(async (req, res) => {
  const when = readDateAndSlot(req.body, 0);
  await changeBooking(req.user, req.params.orderId, "admin", async ({ booking, moveTo, transaction }) => {
    if (!["requested", "confirmed"].includes(booking.status)) {
      throw new BookingError(409, "This booking cannot be confirmed now");
    }
    const employee = await User_modal_default.findOne({
      where: { userId: String(req.body.employeeId ?? ""), role: "employee" },
      transaction,
      lock: transaction.LOCK.SHARE
    });
    if (!employee) throw new BookingError(400, "Choose an employee");
    await moveTo("confirmed", { ...when, employeeUserId: employee.userId });
  });
  res.json({ success: true });
}));
var NEXT = {
  on_the_way: { from: "confirmed" },
  in_progress: { from: "on_the_way", photo: "before" },
  completed: { from: "in_progress", photo: "after" }
};
bookings.patch("/:orderId/status", allowRoles("admin", "employee"), handle(async (req, res) => {
  const status2 = String(req.body?.status ?? "");
  const isAdmin = req.user.role === "admin";
  const step = Object.hasOwn(NEXT, status2) ? NEXT[status2] : null;
  if (isAdmin ? status2 !== "cancelled" : !step) throw new BookingError(400, "That status is not allowed");
  await changeBooking(req.user, req.params.orderId, isAdmin ? "admin" : "assignee", async ({ booking, moveTo, transaction }) => {
    if (isAdmin) {
      if (["completed", "cancelled"].includes(booking.status)) throw new BookingError(409, "This booking is already closed");
    } else {
      if (booking.status !== step.from) throw new BookingError(409, "The booking has changed. Refresh and try again.");
      if (step.photo && !await BookingPhoto.count({ where: { orderId: booking.orderId, kind: step.photo }, transaction })) {
        throw new BookingError(409, `Add ${step.photo === "after" ? "an after" : "a before"} photo first`);
      }
    }
    await moveTo(status2);
  });
  if (status2 === "completed") notifyBooking("completed", Number(req.params.orderId));
  if (status2 === "cancelled") notifyBooking("cancelled", Number(req.params.orderId), "admin");
  res.json({ success: true });
}));
var checkCanAddPhoto = async (booking, kind, transaction) => {
  const allowed = kind === "before" ? ["on_the_way", "in_progress"] : ["in_progress"];
  if (!allowed.includes(booking.status)) throw new BookingError(409, `You cannot add ${kind} photos now`);
  const count = await BookingPhoto.count({ where: { orderId: booking.orderId, kind }, transaction });
  if (count >= MAX_PHOTOS_PER_KIND) throw new BookingError(409, `You can add up to ${MAX_PHOTOS_PER_KIND} ${kind} photos`);
};
bookings.post("/:orderId/photos", allowRoles("employee"), receiveWorkPhoto, handle(async (req, res) => {
  const { kind } = req.body;
  if (!["before", "after"].includes(kind)) throw new BookingError(400, "Choose before or after");
  const change = (work) => changeBooking(req.user, req.params.orderId, "assignee", work);
  await change(({ booking, transaction }) => checkCanAddPhoto(booking, kind, transaction));
  const saved = await saveWorkPhoto(req.file.buffer);
  try {
    await change(async ({ booking, transaction }) => {
      await checkCanAddPhoto(booking, kind, transaction);
      await BookingPhoto.create({
        orderId: booking.orderId,
        kind,
        url: saved.secure_url,
        public_id: saved.public_id,
        byUserId: req.user.userId
      }, { transaction });
    });
  } catch (err) {
    await deleteWorkPhoto(saved.public_id).catch(() => {
    });
    throw err;
  }
  res.status(201).json({ success: true });
}));
bookings.delete("/:orderId/photos/:photoId", allowRoles("employee"), handle(async (req, res) => {
  if (!/^\d{1,9}$/.test(req.params.photoId)) throw new BookingError(404, "Photo not found");
  const publicId = await changeBooking(req.user, req.params.orderId, "assignee", async ({ booking, transaction }) => {
    if (!["on_the_way", "in_progress"].includes(booking.status)) throw new BookingError(409, "Photos can no longer be changed");
    const photo = await BookingPhoto.findOne({ where: { id: req.params.photoId, orderId: booking.orderId }, transaction });
    if (!photo) throw new BookingError(404, "Photo not found");
    await photo.destroy({ transaction });
    return photo.public_id;
  });
  await deleteWorkPhoto(publicId).catch((err) => console.error("Work photo cleanup failed:", err.message));
  res.json({ success: true });
}));
var bookings_default = bookings;

// src/Router/Booking/employees.js
import { Router as Router44 } from "express";
import { Op as Op5 } from "sequelize";
var employees = Router44();
employees.use(authenticateToken, allowRoles("admin"));
employees.get("/", handle(async (_req, res) => {
  const list = await User_modal_default.findAll({
    where: { role: "employee" },
    attributes: ["userId", "name", "phone"],
    order: [["name", "ASC"]]
  });
  res.json({ success: true, employees: list });
}));
employees.patch("/:userId", handle(async (req, res) => {
  const { role } = req.body ?? {};
  if (!["employee", "user"].includes(role)) throw new BookingError(400, "Unknown role");
  await sequelize_default.transaction(async (transaction) => {
    const user2 = await User_modal_default.findOne({
      where: { userId: req.params.userId },
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!user2) throw new BookingError(404, "User not found");
    if (user2.role === "admin") throw new BookingError(409, "An admin account cannot be changed here");
    if (role === "user") {
      const open = await Booking.count({
        where: { employeeUserId: user2.userId, status: { [Op5.in]: ["confirmed", "on_the_way", "in_progress"] } },
        transaction
      });
      if (open) throw new BookingError(409, `Assign their ${open} open job(s) to someone else first`);
    }
    await user2.update({ role }, { transaction });
  });
  res.json({ success: true });
}));
var employees_default = employees;

// src/Router/Admin/switchUser.js
import { Router as Router45 } from "express";
import jwt7 from "jsonwebtoken";
var switchUser = Router45();
switchUser.post("/:userId", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const user2 = await User_modal_default.findOne({ where: { userId: req.params.userId } });
    if (!user2) return res.status(404).json({ success: false, message: "User not found" });
    if (user2.role === "admin") {
      return res.status(409).json({ success: false, message: "You cannot switch to another admin" });
    }
    const token2 = jwt7.sign(
      { id: user2.id, userId: user2.userId, viewedBy: req.user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.json({ success: true, token: token2, userId: user2.userId });
  } catch (err) {
    console.error("Switch user error:", err);
    res.status(500).json({ success: false, message: "Could not switch user" });
  }
});
var switchUser_default = switchUser;

// src/Router/Notification/notifications.js
import { Router as Router47 } from "express";
import { Op as Op6 } from "sequelize";

// src/Router/Notification/pushRoutes.js
import { Router as Router46 } from "express";
var push = Router46();
push.post("/subscribe", handle(async (req, res) => {
  if (!pushReady()) throw new BookingError(409, "Browser alerts are not set up on the server yet");
  const subscription = readSubscription(req.body);
  if (!subscription) throw new BookingError(400, "This browser's subscription is not valid");
  await AdminPushSubscription.upsert({ ...subscription, user_id: req.user.id }, { conflictFields: ["endpoint"] });
  res.json({ success: true });
}));
push.post("/unsubscribe", handle(async (req, res) => {
  const endpoint = String(req.body?.endpoint ?? "");
  await AdminPushSubscription.destroy({ where: { endpoint, user_id: req.user.id } });
  res.json({ success: true });
}));
push.post("/test", handle(async (req, res) => {
  if (!pushReady()) throw new BookingError(409, "Browser alerts are not set up on the server yet");
  const endpoint = String(req.body?.endpoint ?? "");
  const mine = await AdminPushSubscription.findOne({ where: { endpoint, user_id: req.user.id } });
  if (!mine) throw new BookingError(404, "Turn on alerts in this browser first");
  const details = {
    title: "[TEST] New booking",
    booking: "#TEST",
    customer: "Test Customer",
    services: "Full Home Deep Cleaning (2 BHK)",
    amount: "Rs 0",
    visit: "Not scheduled yet"
  };
  try {
    await sendPush(mine.id, details);
  } catch (err) {
    if (err instanceof PushGone) throw new BookingError(410, "This browser's subscription has ended. Turn alerts off and on again.");
    throw new BookingError(502, err.message);
  }
  const orderId = -Math.floor(Date.now() / 1e3);
  const [row, isNew] = await Notification.findOrCreate({
    where: { orderId, event: "test" },
    defaults: { phone: "-", details, status: "sent", read_at: /* @__PURE__ */ new Date() }
  });
  if (isNew) await NotificationMessage.create({ notificationId: row.id, phone: `push:${mine.id}`, status: "sent", attempts: 1, sent_at: /* @__PURE__ */ new Date() });
  res.json({ success: true });
}));
var pushRoutes_default = push;

// src/Router/Notification/notifications.js
var notifications = Router47();
notifications.get("/vapid-public-key", (_req, res) => {
  res.json({ success: true, publicKey: pushReady() ? vapidPublicKey() : null });
});
notifications.use(authenticateToken, allowRoles("admin"));
notifications.use(pushRoutes_default);
var PAGE_SIZE = 30;
var isId = (value) => /^\d{1,9}$/.test(value);
notifications.get("/", handle(async (req, res) => {
  const { show, before } = req.query;
  const where = {};
  if (show === "new") where.read_at = null;
  else if (NOTIFICATION_EVENTS.includes(show)) where.event = show;
  if (isId(before)) where.id = { [Op6.lt]: Number(before) };
  const [found, unread] = await Promise.all([
    Notification.findAll({
      where,
      attributes: ["id", "event", "orderId", "details", "read_at", "created_at"],
      include: [{ model: NotificationMessage, as: "messages", attributes: ["id", "phone", "status", "error"] }],
      order: [["id", "DESC"], [{ model: NotificationMessage, as: "messages" }, "id", "ASC"]],
      limit: PAGE_SIZE + 1
      // one extra tells whether there are older ones
    }),
    Notification.count({ where: { read_at: null } })
  ]);
  const list = found.slice(0, PAGE_SIZE);
  res.json({
    success: true,
    more: found.length > PAGE_SIZE,
    notifications: list.map((n) => ({
      ...n.toJSON(),
      status: overallStatus(n.messages),
      error: n.messages.find((m) => m.error)?.error ?? null
    })),
    unread,
    // "phones" and "whatsappReady" are for the site version from before Telegram.
    phones: notifyPhones(),
    whatsappReady: whatsappReady(),
    channels: channelStatus()
  });
}));
notifications.post("/read", handle(async (req, res) => {
  const orderId = req.body?.orderId;
  if (orderId !== void 0 && !isId(orderId)) throw new BookingError(400, "Booking not found");
  await Notification.update({ read_at: /* @__PURE__ */ new Date() }, { where: { read_at: null, ...orderId !== void 0 && { orderId: Number(orderId) } } });
  res.json({ success: true });
}));
notifications.post("/:id/send", handle(async (req, res) => {
  if (!anyChannelReady()) throw new BookingError(409, "No message channel is set up on the server yet");
  const messages = isId(req.params.id) ? await resend(Number(req.params.id)) : null;
  if (!messages) throw new BookingError(409, "This message was already sent");
  if (!messages.length) throw new BookingError(409, "No one is set up to get this message yet");
  const unsent = messages.filter((m) => m.status !== "sent");
  if (unsent.length) {
    throw new BookingError(502, `Not sent to ${unsent.map((m) => recipientLabel(m.phone)).join(", ")}: ${unsent[0].error ?? (recipientReady(unsent[0].phone) ? "still sending" : "not set up")}`);
  }
  res.json({ success: true });
}));
var notifications_default = notifications;

// src/server.js
var app = express();
var httpServer = createServer(app);
var envFrontendUrls = (process.env.FRONTEND_URL || "").split(",").map((origin) => origin.trim()).filter(Boolean);
var ALLOWED_ORIGINS = Array.from(
  /* @__PURE__ */ new Set([
    ...envFrontendUrls,
    "https://dm-advancetech.com",
    "https://www.dm-advancetech.com",
    "http://100.90.254.6:3110",
    "http://100.90.254.6:5173",
    "http://100.90.254.6:3000",
    "http://localhost:3110",
    "http://localhost:5173",
    "http://192.168.1.24:3110",
    "http://172.22.0.1:3110"
  ])
);
var io = new Server(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true
  },
  pingTimeout: 6e4,
  pingInterval: 25e3,
  transports: ["websocket", "polling"]
});
app.get("/", (_req, res) => {
  res.json({ success: true, message: "Server is running \u2705" });
});
var SERVER_START_TIME = (/* @__PURE__ */ new Date()).toISOString();
app.get("/health", (_req, res) => {
  const uptimeSec = Math.floor(process.uptime());
  res.status(200).json({
    success: true,
    db: global.isDBReady ? "ready" : "initializing",
    uptime: uptimeSec,
    uptimeFormatted: `${Math.floor(uptimeSec / 3600)}h ${Math.floor(uptimeSec % 3600 / 60)}m ${uptimeSec % 60}s`,
    startedAt: SERVER_START_TIME,
    memory: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(compression());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }
    if (ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use("/payment-webhook", express.raw({ type: "application/json" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use("/upload", express.static("upload"));
var globalLimiter = rateLimit({
  windowMs: 60 * 1e3,
  // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
  skip: (req) => req.path === "/" || req.path === "/health"
});
var authLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, please try after 15 minutes." }
});
app.use(globalLimiter);
var DB_BYPASS_ROUTES = /* @__PURE__ */ new Set(["/", "/health", "/payment-webhook"]);
app.use((req, res, next) => {
  if (DB_BYPASS_ROUTES.has(req.path)) return next();
  if (!global.isDBReady) {
    return res.status(503).json({
      success: false,
      message: "Server is starting up, please retry in a few seconds."
    });
  }
  next();
});
app.use((req, _res, next) => {
  req.io = io;
  next();
});
io.on("connection", (socket) => {
  console.log(`\u{1F4E1} Socket Connected: ${socket.id}`);
  console.log(`   Transport: ${socket.conn.transport.name}`);
  console.log(`   Origin: ${socket.handshake.headers.origin || "none"}`);
  socket.conn.on("upgrade", () => {
    console.log(
      `\u{1F504} Socket Transport Upgraded [${socket.id}]: ${socket.conn.transport.name}`
    );
  });
  socket.on("join_ticket", (ticketId) => {
    socket.join(String(ticketId));
    console.log(`\u{1F465} Joined room: ${ticketId}`);
  });
  socket.on("send_message", (data) => {
    if (!data?.ticket_id) return;
    io.to(String(data.ticket_id)).emit("receive_message", data);
  });
  socket.on("disconnect", (reason, details) => {
    console.log(`\u274C Socket Disconnected [${socket.id}]`);
    console.log(`   Reason: ${reason}`);
    if (details) {
      console.log(`   Details:`, details);
    }
  });
  socket.on("error", (error) => {
    console.error(`\u26A0\uFE0F Socket Error [${socket.id}]:`, error);
  });
});
app.use("/payment-webhook", webhookPayment_default);
app.use("/send-code", authLimiter, sendEmail_default);
app.use("/verify-code", authLimiter, verifyEmail_default);
app.use("/create-user", authLimiter, createUser_default);
app.use("/verify-password", authLimiter, verifyPassword_default);
app.use("/forget-send-code", authLimiter, forgetSendOtp_default);
app.use("/forget-verify-code", authLimiter, verifyForgetOtp_default);
app.use("/update-password", authLimiter, updatePassword_default);
app.use("/users", users_default);
app.use("/user", user_default);
app.use("/all-users", alluser_default);
app.use("/my-users", my_users_default);
app.use("/admin", adminWallet_default);
app.use("/courses", courses_default);
app.use("/single-course", coursesId_default);
app.use("/create_course", createCourses_default);
app.use("/manage_course", manageCourses_default);
app.use("/cart", cart_default);
app.use("/add-cart", cartCreate_default);
app.use("/remove-cart", deleteCart_default);
app.use("/create-order", createOrder_default);
app.use("/orders", getOrder_default);
app.use("/user-order", getUserOrder_default);
app.use("/single-order", getSingleOrder_default);
app.use("/invoice", getOrderForInvoice_default);
app.use("/bookings", bookings_default);
app.use("/employees", employees_default);
app.use("/switch-user", switchUser_default);
app.use(["/notifications", "/api/notifications"], notifications_default);
app.use("/checkout", createPayment_default);
app.use("/payment/verify", verifyPayment_default);
app.use("/get-payment", getPayment_default);
app.use("/get-user-payment", getUserPyement_default);
app.use("/update-payment", changePaymentStatus_default);
app.use("/my-courses", myCourses_default);
app.use("/wallet", wallet_default);
app.use("/all-tickets", getAllTickets_default);
app.use("/tickets/status", updateTicket_default);
app.use("/tickets/chat", ticketChat_default);
app.use("/tickets/chat/send", ticketChatPost_default);
app.use("/tickets/create", createTicket_default);
app.use("/user-ticket", userTicket_default);
app.use("/history-withdraw-all", withdraw_get_default);
app.use("/history-withdraw-my", withdraw_user_get_default);
app.use("/request-payment", withdraw_post_default);
app.use("/update-withdraw", withdraw_patch_default);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`
  });
});
app.use((err, req, res, _next) => {
  if (err.message?.startsWith("CORS:")) {
    return res.status(403).json({ success: false, message: err.message });
  }
  console.error("\u{1F525} Unhandled Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});
var MAX_DB_RETRIES = 5;
var DB_RETRY_BASE_MS = 2e3;
async function runBackgroundTasks(retryCount = 0) {
  try {
    console.time("1\uFE0F\u20E3 DB Auth");
    await sequelize_default.authenticate();
    global.isDBReady = true;
    console.log("\u{1F4E1} DB Connected \u2705");
    console.timeEnd("1\uFE0F\u20E3 DB Auth");
    try {
      await sequelize_default.sync();
      console.log("\u{1F4E6} Models synced \u2705");
    } catch (syncErr) {
      console.error("\u26A0\uFE0F  Model sync warning:", syncErr.message);
    }
    startNotificationRetries();
    issueInvoices();
    try {
      await seedAdmin();
    } catch (_) {
    }
  } catch (err) {
    console.error(`\u274C DB Auth failed (attempt ${retryCount + 1}/${MAX_DB_RETRIES}):`, err.message);
    global.isDBReady = false;
    console.timeEnd("1\uFE0F\u20E3 DB Auth");
    if (retryCount < MAX_DB_RETRIES - 1) {
      const delayMs = DB_RETRY_BASE_MS * Math.pow(2, retryCount);
      console.log(`\u{1F504} Retrying DB connection in ${delayMs / 1e3}s...`);
      setTimeout(() => runBackgroundTasks(retryCount + 1), delayMs);
    } else {
      console.error("\u{1F6AB} All DB connection retries exhausted. Server running without DB.");
    }
  }
}
function gracefulShutdown(signal) {
  console.log(`
\u{1F4F4} ${signal} received. Shutting down gracefully...`);
  httpServer.close(async () => {
    try {
      await sequelize_default.close();
      console.log("\u{1F5C4}\uFE0F  DB connection closed.");
    } catch (_) {
    }
    console.log("\u{1F44B} Server closed. Goodbye.");
    process.exit(0);
  });
  setTimeout(() => {
    console.error("\u26A0\uFE0F  Forcefully shutting down after timeout.");
    process.exit(1);
  }, 1e4);
}
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("uncaughtException", (err) => console.error("\u{1F525} uncaughtException:", err));
process.on("unhandledRejection", (err) => console.error("\u{1F525} unhandledRejection:", err));
var PORT = process.env.PORT || 5e3;
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`\u{1F680} Server listening on port ${PORT}`);
  runBackgroundTasks();
});
//# sourceMappingURL=server.js.map
