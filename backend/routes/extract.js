const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const authenticatePatient = require("../middleware/authMiddleware");
const { extractDocument } = require("../services/documentExtractor");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, crypto.randomUUID() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF, JPG and PNG files are allowed"));
        }
    }
});

// Extract information from uploaded document
router.post(
    "/",
    authenticatePatient,
    upload.single("file"),
    async (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a document"
            });
        }

        try {
            const result = await extractDocument(
                req.file.path,
                req.file.mimetype
            );

            res.json({
                message: "Document processed successfully",
                details: result.details,
                extractedText: result.extractedText
            });

        } catch (error) {
            console.error("Extraction error:", error);

            res.status(500).json({
                message: "Could not extract document information"
            });

        } finally {
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
        }
    }
);

module.exports = router;