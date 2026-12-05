const express = require("express");
const crypto = require("crypto");
const QRCode = require("qrcode");

const db = require("../database/db");

const authenticatePatient = require("../middleware/authMiddleware");
const authenticateDoctor = require("../middleware/doctorAuthMiddleware");

const router = express.Router();


// ==========================================
// 1. GENERATE PATIENT QR CODE
// ==========================================

router.post("/generate", authenticatePatient, async (req, res) => {
    try {
        const patientId = req.patient.patientId;

        const token = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        db.run(
            "UPDATE qr_tokens SET is_active = 0 WHERE patient_id = ?",
            [patientId],
            (err) => {

                if (err) {
                    return res.status(500).json({
                        message: "Could not update QR token"
                    });
                }

                db.run(
                    `INSERT INTO qr_tokens
                    (patient_id, token_hash, is_active)
                    VALUES (?, ?, 1)`,
                    [patientId, tokenHash],
                    async function (err) {

                        if (err) {
                            return res.status(500).json({
                                message: "QR generation failed"
                            });
                        }

                        try {
                            const qrPayload = `MV360:${token}`;

                            const qrCode = await QRCode.toDataURL(qrPayload);

                            res.status(201).json({
                                message: "Secure QR generated successfully",
                                qrCode
                            });

                        } catch (qrError) {
                            res.status(500).json({
                                message: "QR image generation failed"
                            });
                        }
                    }
                );
            }
        );

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
});


// ==========================================
// 2. DOCTOR SCANS AND VALIDATES PATIENT QR
// ==========================================

router.post("/scan", authenticateDoctor, (req, res) => {

    let { qrToken } = req.body;

    if (!qrToken) {
        return res.status(400).json({
            message: "QR token is required"
        });
    }

    // Remove QR prefix
    qrToken = qrToken.trim();

    if (qrToken.startsWith("MV360:")) {
        qrToken = qrToken.substring(6);
    }

    if (!/^[a-f0-9]{64}$/i.test(qrToken)) {
        return res.status(400).json({
            message: "Invalid QR code"
        });
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(qrToken)
        .digest("hex");

    db.get(
        `SELECT patient_id
         FROM qr_tokens
         WHERE token_hash = ? AND is_active = 1`,
        [tokenHash],
        (err, qrRecord) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (!qrRecord) {
                return res.status(404).json({
                    message: "QR code is invalid or expired"
                });
            }

            db.run(
                `INSERT INTO access_requests
                (patient_id, doctor_id, status)
                VALUES (?, ?, 'PENDING')`,
                [
                    qrRecord.patient_id,
                    req.doctor.doctorId
                ],
                function (insertErr) {

                    if (insertErr) {
                        console.error(insertErr.message);

                        return res.status(500).json({
                            message: "Could not create access request"
                        });
                    }

                    res.status(201).json({
                        message: "Access request sent to patient",
                        requestId: this.lastID,
                        status: "PENDING"
                    });
                }
            );
        }
    );
});

module.exports = router;