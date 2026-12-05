const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const db = require("../database/db");

const authenticatePatient = require("../middleware/authMiddleware");
const authenticateDoctor = require("../middleware/doctorAuthMiddleware");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ==========================================
// FILE STORAGE
// ==========================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            crypto.randomUUID() +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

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


// ==========================================
// 1. PATIENT UPLOAD MEDICAL RECORD
// ==========================================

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


// ==========================================
// 2. PATIENT VIEW OWN MEDICAL RECORDS
// ==========================================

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


// ==========================================
// 3. PATIENT DELETE MEDICAL RECORD
// ==========================================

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

                    const filePath = path.join(
                        uploadDir,
                        path.basename(record.file_path)
                    );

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


// ==========================================
// 4. DOCTOR VIEW AUTHORIZED PATIENT RECORDS
// ==========================================

router.get(
    "/doctor/requests/:requestId",
    authenticateDoctor,
    (req, res) => {

        const requestId = req.params.requestId;
        const doctorId = req.doctor.doctorId;

        // Verify doctor permission
        db.get(
            `SELECT
                ar.id AS requestId,
                ar.patient_id AS patientId,
                ar.status,
                ap.expires_at,
                ap.revoked_at,
                p.patient_id AS publicPatientId,
                p.full_name AS patientName
             FROM access_requests ar
             JOIN access_permissions ap
                ON ar.id = ap.request_id
             JOIN patients p
                ON ar.patient_id = p.id
             WHERE ar.id = ?
             AND ar.doctor_id = ?
             AND ar.status = 'APPROVED'
             AND ap.revoked_at IS NULL
             AND datetime(ap.expires_at) > datetime('now')`,

            [requestId, doctorId],

            (err, permission) => {

                if (err) {
                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (!permission) {
                    return res.status(403).json({
                        message: "Access denied. Permission is expired, revoked or not approved."
                    });
                }

                // Fetch authorized patient's records
                db.all(
                    `SELECT
                        id,
                        record_type,
                        hospital,
                        department,
                        record_date,
                        description,
                        file_name,
                        uploaded_at
                     FROM medical_records
                     WHERE patient_id = ?`,

                    [permission.patientId],

                    (recordErr, records) => {

                        if (recordErr) {
                            return res.status(500).json({
                                message: "Could not fetch medical records"
                            });
                        }

                        res.json({
                            message: "Authorized medical records",
                            patient: {
                                patientId: permission.publicPatientId,
                                fullName: permission.patientName
                            },
                            expiresAt: permission.expires_at,
                            records
                        });
                    }
                );
            }
        );
    }
);


// ==========================================
// 5. DOCTOR DOWNLOAD AUTHORIZED MEDICAL FILE
// ==========================================

router.get(
    "/doctor/requests/:requestId/records/:recordId/file",
    authenticateDoctor,
    (req, res) => {

        const requestId = req.params.requestId;
        const recordId = req.params.recordId;
        const doctorId = req.doctor.doctorId;

        // Check permission again for every file download
        db.get(
            `SELECT ar.patient_id
             FROM access_requests ar
             JOIN access_permissions ap
                ON ar.id = ap.request_id
             WHERE ar.id = ?
             AND ar.doctor_id = ?
             AND ar.status = 'APPROVED'
             AND ap.revoked_at IS NULL
             AND datetime(ap.expires_at) > datetime('now')`,

            [requestId, doctorId],

            (err, permission) => {

                if (err) {
                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (!permission) {
                    return res.status(403).json({
                        message: "Access denied. Permission expired or revoked."
                    });
                }

                db.get(
                    `SELECT *
                     FROM medical_records
                     WHERE id = ? AND patient_id = ?`,

                    [recordId, permission.patient_id],

                    (recordErr, record) => {

                        if (recordErr) {
                            return res.status(500).json({
                                message: "Database error"
                            });
                        }

                        if (!record) {
                            return res.status(404).json({
                                message: "Medical record not found"
                            });
                        }

                        const filePath = path.join(
                            uploadDir,
                            path.basename(record.file_path)
                        );

                        if (!fs.existsSync(filePath)) {
                            return res.status(404).json({
                                message: "Medical file not found"
                            });
                        }

                        res.download(filePath, record.file_name);
                    }
                );
            }
        );
    }
);


module.exports = router;