import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import "./upload.js"; // configures cloudinary

const TYPES = ["image/jpeg", "image/png", "image/webp"];

// Kept in memory so nothing reaches Cloudinary until the booking checks have passed.
const receive = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => cb(null, TYPES.includes(file.mimetype)),
}).single("photo");

export const receiveWorkPhoto = (req, res, next) =>
    receive(req, res, (err) => {
        if (err) {
            const message = err.code === "LIMIT_FILE_SIZE" ? "The photo must be under 5 MB" : "Photo upload failed";
            return res.status(400).json({ success: false, message });
        }
        if (!req.file) return res.status(400).json({ success: false, message: "Choose a JPG, PNG or WebP photo" });
        next();
    });

export const saveWorkPhoto = (buffer) =>
    new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                {
                    folder: "work-photos",
                    allowed_formats: ["jpg", "jpeg", "png", "webp"],
                    transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto" }],
                },
                (err, result) => (err ? reject(err) : resolve(result)),
            )
            .end(buffer);
    });

export const deleteWorkPhoto = (publicId) => cloudinary.uploader.destroy(publicId);
