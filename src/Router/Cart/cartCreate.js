import { Router } from "express";
import CartItem from "../../Modal/Cart.modal.js";
import Courses from "../../Modal/courses.modal.js";
import { CartRate } from "../../Modal/Rate.modal.js";
import { priceFor, withRates } from "../../service/rateService.js";
import { authenticateToken } from "../../../middleware/authentication.js";


const createCart = Router();


createCart.post("/", authenticateToken, async (req, res) => {
    try {
        const { course_id, rate_id } = req.body;
        const userIdFromToken = req.user.userId;
        if (!course_id) {
            return res.status(400).json({ message: "Course ID is required" });
        }

        const service = await Courses.findByPk(course_id, { include: [withRates] });
        if (!service) {
            return res.status(404).json({ message: "This service is no longer available" });
        }
        const chosen = priceFor(service, rate_id);
        if (!chosen) {
            return res.status(400).json({ message: "Choose a rate for this service" });
        }
        const saveChoice = () => chosen.rate
            ? CartRate.upsert({ userId: userIdFromToken, course_id: service.id, rate_id: chosen.rate.id })
            : CartRate.destroy({ where: { userId: userIdFromToken, course_id: service.id } });

        const already = await CartItem.findOne({
            where: {
                userId: userIdFromToken,
                course_id: course_id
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
        await CartItem.create({
            userId: userIdFromToken,
            course_id
        });

        res.json({ message: "Added to your cart" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



export default createCart;
