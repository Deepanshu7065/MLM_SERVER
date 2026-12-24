import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../../Modal/User.modal.js";
import { authenticateToken } from "../../../middleware/authentication.js";
import { allowRoles } from "../../../middleware/roleMiddleware.js";

const switchUser = Router();

// POST /switch-user/:userId
// Logs an admin in as a customer or employee for one hour, without their password.
// authenticateToken logs every change made with this session.
switchUser.post("/:userId", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const user = await User.findOne({ where: { userId: req.params.userId } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.role === "admin") {
      return res.status(409).json({ success: false, message: "You cannot switch to another admin" });
    }
    const token = jwt.sign(
      { id: user.id, userId: user.userId, viewedBy: req.user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.json({ success: true, token, userId: user.userId });
  } catch (err) {
    console.error("Switch user error:", err);
    res.status(500).json({ success: false, message: "Could not switch user" });
  }
});

export default switchUser;
