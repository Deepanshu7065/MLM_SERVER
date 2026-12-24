import { Router } from "express";
import sequelize from "../../DB/sequelize.js";
import { lowestPrice, RateError, readRates, saveRates, withRates } from "../../service/rateService.js";
import Courses from "../../Modal/courses.modal.js";
import User from "../../Modal/User.modal.js";
// fs ki ab zaroorat nahi hai agar aap sirf Cloudinary use kar rahe hain
import { uploadCourseImage } from "../../../middleware/upload.js";
import { authenticateToken } from "../../../middleware/authentication.js";
import { allowRoles } from "../../../middleware/roleMiddleware.js";

const createCourses = Router();

createCourses.post("/", authenticateToken, allowRoles("admin"), uploadCourseImage, async (req, res) => {
  try {
    const { course_name, lesson, description, duration, category_id } = req.body;
    const rates = readRates(req.body.rates) ?? [];
    // With several rates, courses.price is the lowest one: the "from" price.
    const price = rates.length > 0 ? lowestPrice(rates) : req.body.price;
    const user_id = req.user.userId;

    if (!course_name || !description || !price || !duration || !category_id || !lesson) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const priceNum = parseFloat(price);
    const durationNum = parseInt(duration);

    if (isNaN(priceNum)) return res.status(400).json({ error: "Price must be a number." });
    if (isNaN(durationNum)) return res.status(400).json({ error: "Duration must be a number." });

    const user = await User.findOne({ where: { userId: user_id } });
    if (!user) return res.status(404).json({ error: "User not found." });

    if (!req.file) return res.status(400).json({ error: "Image file is required." });

    const imageURL = req.file.path; 

    const course = await sequelize.transaction(async (transaction) => {
      const created = await Courses.create({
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
      course,
    });

  } catch (err) {
    if (err instanceof RateError) return res.status(400).json({ error: err.message });
    console.error("Error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default createCourses;