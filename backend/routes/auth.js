
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../database/db");

const router = express.Router();

// PATIENT REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const { fullName, mobile, email, password } = req.body;

        if (!fullName || !mobile || !password) {
            return res.status(400).json({
                message: "Name, mobile and password are required"
            });
        }

        if (!/^[6-9]\d{9}$/.test(mobile)) {
            return res.status(400).json({
                message: "Invalid mobile number"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const patientId = "MV360-" + crypto.randomUUID();

        db.run(
            `INSERT INTO patients
            (patient_id, full_name, mobile, email, password)
            VALUES (?, ?, ?, ?, ?)`,
            [patientId, fullName, mobile, email || null, hashedPassword],
            async function (err) {
                if (err) {
                    return res.status(400).json({
                        message: "Mobile or email already registered"
                    });
                }

                const otpHash = await bcrypt.hash("123456", 10);
                const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

                db.run(
                    `INSERT INTO otp_verifications
                    (patient_id, otp_hash, expires_at)
                    VALUES (?, ?, ?)`,
                    [this.lastID, otpHash, expiresAt],
                    (otpErr) => {
                        if (otpErr) {
                            return res.status(500).json({
                                message: "Could not create OTP"
                            });
                        }

                        res.status(201).json({
                            message: "Registration successful. Verify OTP.",
                            patientId,
                            demoOTP: "123456"
                        });
                    }
                );
            }
        );

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});


// VERIFY OTP
router.post("/verify-otp", (req, res) => {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
        return res.status(400).json({
            message: "Mobile and OTP are required"
        });
    }

    db.get(
        `SELECT o.*, p.id AS patient_db_id
         FROM otp_verifications o
         JOIN patients p ON p.id = o.patient_id
         WHERE p.mobile = ?
         ORDER BY o.id DESC LIMIT 1`,
        [mobile],
        async (err, record) => {
            if (err || !record) {
                return res.status(400).json({
                    message: "OTP request not found"
                });
            }

            if (record.attempts >= 5) {
                return res.status(429).json({
                    message: "Too many attempts. Register again."
                });
            }

            if (new Date(record.expires_at) < new Date()) {
                return res.status(400).json({
                    message: "OTP expired. Register again."
                });
            }

            const valid = await bcrypt.compare(
                String(otp),
                record.otp_hash
            );

            if (!valid) {
                db.run(
                    `UPDATE otp_verifications
                     SET attempts = attempts + 1 WHERE id = ?`,
                    [record.id]
                );

                return res.status(400).json({
                    message: "Invalid OTP"
                });
            }

            db.run(
                `UPDATE patients SET is_verified = 1 WHERE id = ?`,
                [record.patient_db_id],
                (updateErr) => {
                    if (updateErr) {
                        return res.status(500).json({
                            message: "Verification failed"
                        });
                    }

                    const token = jwt.sign(
                        { patientId: record.patient_db_id, role: "patient" },
                        process.env.JWT_SECRET,
                        { expiresIn: "1d" }
                    );

                    res.json({
                        message: "Account verified successfully",
                        token
                    });
                }
            );
        }
    );
});

// PATIENT LOGIN-here contains login details of patients
router.post("/login", (req, res) => {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
        return res.status(400).json({
            message: "Mobile and password are required"
        });
    }

    db.get(
        `SELECT * FROM patients WHERE mobile = ?`,
        [mobile],
        async (err, patient) => {
            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (!patient) {
                return res.status(401).json({
                    message: "Invalid mobile number or password"
                });
            }

            if (patient.is_verified !== 1) {
                return res.status(403).json({
                    message: "Please verify your account first"
                });
            }

            const validPassword = await bcrypt.compare(
                password,
                patient.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    message: "Invalid mobile number or password"
                });
            }

            const token = jwt.sign(
                {
                    patientId: patient.id,
                    role: "patient"
                },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            res.json({
                message: "Login successful",
                token,
                patient: {
                    patientId: patient.patient_id,
                    fullName: patient.full_name,
                    mobile: patient.mobile,
                    email: patient.email
                }
            });
        }
    );
});
module.exports = router;
