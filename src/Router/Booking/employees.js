import { Router } from "express";
import { Op } from "sequelize";
import sequelize from "../../DB/sequelize.js";
import { authenticateToken } from "../../../middleware/authentication.js";
import { allowRoles } from "../../../middleware/roleMiddleware.js";
import { Booking, User } from "../../Modal/index.js";
import { BookingError } from "../../service/bookingService.js";
import { handle } from "./handle.js";

const employees = Router();
employees.use(authenticateToken, allowRoles("admin"));

employees.get("/", handle(async (_req, res) => {
    const list = await User.findAll({
        where: { role: "employee" },
        attributes: ["userId", "name", "phone"],
        order: [["name", "ASC"]],
    });
    res.json({ success: true, employees: list });
}));

// PATCH /employees/:userId { role: "employee" | "user" }. Admin accounts cannot be changed here.
employees.patch("/:userId", handle(async (req, res) => {
    const { role } = req.body ?? {};
    if (!["employee", "user"].includes(role)) throw new BookingError(400, "Unknown role");

    await sequelize.transaction(async (transaction) => {
        const user = await User.findOne({
            where: { userId: req.params.userId },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!user) throw new BookingError(404, "User not found");
        if (user.role === "admin") throw new BookingError(409, "An admin account cannot be changed here");
        if (role === "user") {
            const open = await Booking.count({
                where: { employeeUserId: user.userId, status: { [Op.in]: ["confirmed", "on_the_way", "in_progress"] } },
                transaction,
            });
            if (open) throw new BookingError(409, `Assign their ${open} open job(s) to someone else first`);
        }
        await user.update({ role }, { transaction });
    });
    res.json({ success: true });
}));

export default employees;
