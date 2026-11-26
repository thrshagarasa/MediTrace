const express = require("express");
const crypto = require("crypto");
const QRCode = require("qrcode");
const db = require("../database/db");
const authenticatePatient = require("../middleware/authMiddleware");

const router = express.Router();

// Generate secure patient QR code
router.post("/generate", authenticatePatient, async (req, res) => {
    try {
        const patientId = req.patient.patientId;

        // Generate random secure token
        const token = crypto.randomBytes(32).toString("hex");

        // Store only the hashed token in database
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Deactivate previous QR tokens
        db.run(
            "UPDATE qr_tokens SET is_active = 0 WHERE patient_id = ?",
            [patientId],
            async (err) => {
                if (err) {
                    return res.status(500).json({
                        message: "Could not update QR token"
                    });
                }

                // Save new token
                db.run(
                    "INSERT INTO qr_tokens (patient_id, token_hash) VALUES (?, ?)",
                    [patientId, tokenHash],
                    async function (err) {
                        if (err) {
                            return res.status(500).json({
                                message: "QR generation failed"
                            });
                        }

                        // QR contains only the secure token
                        const qrPayload = `MV360:${token}`;

                        const qrCode = await QRCode.toDataURL(qrPayload);

                        res.status(201).json({
                            message: "Secure QR generated successfully",
                            qrCode: qrCode
                        });
                    }
                );
            }
        );

    } catch (error) {
        res.status(500).json({
            message: "Something went wrong"
        });
    }
});

module.exports = router;