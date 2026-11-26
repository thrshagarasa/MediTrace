
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const db = require("../database/db");
const authenticatePatient = require("../middleware/authMiddleware");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// File storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName = crypto.randomUUID() +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

// File validation
const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF, JPG and PNG files are allowed"));
        }
    }
});

// UPLOAD MEDICAL RECORD
router.post(
    "/upload",
    authenticatePatient,
    upload.single("file"),
    (req, res) => {

        if (!req.file) {
            return res.status(400).json({
                message: "Please select a file"
            });
        }

        const {
            recordType,
            hospital,
            department,
            recordDate,
            description
        } = req.body;

        if (!recordType || !recordDate) {
            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Record type and date are required"
            });
        }

        const patientId = req.patient.patientId;

        db.run(
            `INSERT INTO medical_records
            (patient_id, record_type, hospital, department,
             record_date, description, file_name, file_path)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,

            [
                patientId,
                recordType,
                hospital || null,
                department || null,
                recordDate,
                description || null,
                req.file.originalname,
                req.file.filename
            ],

            function(err) {
                if (err) {
                    fs.unlinkSync(req.file.path);

                    return res.status(500).json({
                        message: "Could not save medical record"
                    });
                }

                res.status(201).json({
                    message: "Medical record uploaded successfully",
                    recordId: this.lastID
                });
            }
        );
    }
);

// VIEW MEDICAL RECORDS
router.get("/", authenticatePatient, (req, res) => {

    db.all(
        `SELECT id, record_type, hospital, department,
         record_date, description, file_name, uploaded_at
         FROM medical_records
         WHERE patient_id = ?`,

        [req.patient.patientId],

        (err, records) => {
            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            res.json(records);
        }
    );
});

// DELETE MEDICAL RECORD
router.delete("/:id", authenticatePatient, (req, res) => {

    db.get(
        `SELECT * FROM medical_records
         WHERE id = ? AND patient_id = ?`,

        [req.params.id, req.patient.patientId],

        (err, record) => {
            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (!record) {
                return res.status(404).json({
                    message: "Record not found"
                });
            }

            db.run(
                `DELETE FROM medical_records
                 WHERE id = ? AND patient_id = ?`,

                [record.id, req.patient.patientId],

                function(deleteErr) {
                    if (deleteErr) {
                        return res.status(500).json({
                            message: "Could not delete record"
                        });
                    }

                    const filePath = path.join(uploadDir, record.file_path);

                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }

                    res.json({
                        message: "Medical record deleted successfully"
                    });
                }
            );
        }
    );
});

module.exports = router;
