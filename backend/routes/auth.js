
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../database/db");

const router = express.Router();


// ==========================================
// 1. PATIENT REGISTRATION
// ==========================================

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

                const expiresAt = new Date(
                    Date.now() + 30 * 60 * 1000
                ).toISOString();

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
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// ==========================================
// 2. PATIENT OTP VERIFICATION
// ==========================================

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
                     SET attempts = attempts + 1
                     WHERE id = ?`,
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
                        {
                            patientId: record.patient_db_id,
                            role: "patient"
                        },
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


// ==========================================
// 3. PATIENT LOGIN
// ==========================================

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


// ==========================================
// 4. DOCTOR REGISTRATION
// ==========================================

router.post("/doctor/register", async (req, res) => {

    try {

        const {
            fullName,
            medicalId,
            email,
            password,
            hospital
        } = req.body;

        if (!fullName || !medicalId || !email || !password || !hospital) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const cleanMedicalId = medicalId.trim().toUpperCase();

        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            `INSERT INTO doctors
            (full_name, medical_id, email, password, hospital)
            VALUES (?, ?, ?, ?, ?)`,
            [
                fullName.trim(),
                cleanMedicalId,
                email.trim().toLowerCase(),
                hashedPassword,
                hospital.trim()
            ],
            function (err) {

                if (err) {

                    if (err.message.includes("UNIQUE")) {
                        return res.status(409).json({
                            message: "Medical ID or email already registered"
                        });
                    }

                    console.error(err.message);

                    return res.status(500).json({
                        message: "Doctor registration failed"
                    });
                }

                res.status(201).json({
                    message: "Doctor registered successfully",
                    doctor: {
                        id: this.lastID,
                        fullName,
                        medicalId: cleanMedicalId,
                        hospital
                    }
                });
            }
        );

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// ==========================================
// 5. DOCTOR LOGIN USING MEDICAL REGISTRATION ID
// ==========================================

router.post("/doctor/login", (req, res) => {

    const { medicalId, password } = req.body;

    if (!medicalId || !password) {
        return res.status(400).json({
            message: "Medical Registration ID and password are required"
        });
    }

    const cleanMedicalId = medicalId.trim().toUpperCase();

    db.get(
        `SELECT * FROM doctors WHERE medical_id = ?`,
        [cleanMedicalId],
        async (err, doctor) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (!doctor) {
                return res.status(401).json({
                    message: "Invalid Medical Registration ID or password"
                });
            }

            const validPassword = await bcrypt.compare(
                password,
                doctor.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    message: "Invalid Medical Registration ID or password"
                });
            }

            const token = jwt.sign(
                {
                    doctorId: doctor.id,
                    role: "doctor"
                },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            res.json({
                message: "Doctor login successful",
                token,
                doctor: {
                    id: doctor.id,
                    fullName: doctor.full_name,
                    medicalId: doctor.medical_id,
                    email: doctor.email,
                    hospital: doctor.hospital
                }
            });
        }
    );
});


module.exports = router;
