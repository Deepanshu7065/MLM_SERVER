import { Router } from "express";
import CartItem from "../../Modal/Cart.modal.js";
import Courses from "../../Modal/courses.modal.js";
import { CartRate } from "../../Modal/Rate.modal.js";
import { priceFor, withRates } from "../../service/rateService.js";
import { authenticateToken } from "../../../middleware/authentication.js";

const cartRouter = Router();

cartRouter.get("/:userId", authenticateToken, async (req, res) => {
  try {
    const userIdFromToken = req.user.userId;

    const cart = await CartItem.findAll({
      where: { userId: userIdFromToken },
      include: [{
        model: Courses,
        attributes: ['id', 'course_name', 'price', 'image', 'duration', 'category_id'],
        include: [withRates],
      }],
    });

    const choices = await CartRate.findAll({ where: { userId: userIdFromToken }, raw: true });
    const rateOf = new Map(choices.map((c) => [c.course_id, c.rate_id]));

    // `course.price` is the price of the chosen rate. It is 0 with `needsRate` when the admin
    // has added rates, or removed the chosen one, since the service was put in the cart.
    res.json(cart.map((row) => {
      const item = row.toJSON();
      if (!item.course) return item;
      const chosen = priceFor(item.course, rateOf.get(item.course_id));
      return {
        ...item,
        rate_id: chosen?.rate?.id ?? null,
        needsRate: !chosen,
        course: { ...item.course, price: chosen?.price ?? 0, rate_label: chosen?.rate?.label ?? null },
      };
    }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


export default cartRouter;
