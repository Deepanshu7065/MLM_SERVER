import { Router } from "express";
import sequelize from "../../DB/sequelize.js";
import { ServiceRate } from "../../Modal/Rate.modal.js";
import { lowestPrice, RateError, readRates, saveRates, withRates } from "../../service/rateService.js";
import Courses from "../../Modal/courses.modal.js";
import { uploadCourseImage } from "../../../middleware/upload.js";
import { authenticateToken } from "../../../middleware/authentication.js";
import { allowRoles } from "../../../middleware/roleMiddleware.js";

import fs from 'fs';

const manageCourses = Router();

manageCourses.put("/:id", authenticateToken, allowRoles("admin"), uploadCourseImage, async (req, res) => {
    try {
        const courseId = req.params.id;
        const { rates: sentRates, ...updates } = req.body;
        const rates = readRates(sentRates);
        
        const course = await Courses.findByPk(courseId);
        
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
        
        await sequelize.transaction(async (transaction) => {
            if (rates) await saveRates(course.id, rates, transaction);
            // With several rates, courses.price is always the lowest one: the "from" price.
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
        const course = await Courses.findByPk(courseId);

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

export default manageCourses;