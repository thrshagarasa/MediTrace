
const express = require("express");
const db = require("../database/db");
const authenticatePatient = require("../middleware/authMiddleware");

const router = express.Router();

// SAVE HEALTH PROFILE
router.post("/", authenticatePatient, (req, res) => {

    const {
        dob,
        gender,
        bloodGroup,
        hasAllergies,
        allergies,
        emergencyContact
    } = req.body;

    const patientId = req.patient.patientId;

    if (!dob || !gender || !bloodGroup || !hasAllergies || !emergencyContact) {
        return res.status(400).json({
            message: "Please fill all required fields"
        });
    }

    db.run(
        `INSERT INTO health_profiles
        (patient_id, dob, gender, blood_group, has_allergies, allergies, emergency_contact)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(patient_id) DO UPDATE SET
        dob = excluded.dob,
        gender = excluded.gender,
        blood_group = excluded.blood_group,
        has_allergies = excluded.has_allergies,
        allergies = excluded.allergies,
        emergency_contact = excluded.emergency_contact`,
        [
            patientId,
            dob,
            gender,
            bloodGroup,
            hasAllergies,
            allergies || null,
            emergencyContact
        ],
        function(err) {
            if (err) {
                console.error(err.message);
                return res.status(500).json({
                    message: "Could not save health profile"
                });
            }

            res.status(201).json({
                message: "Health profile saved successfully"
            });
        }
    );
});


// GET HEALTH PROFILE
router.get("/", authenticatePatient, (req, res) => {

    const patientId = req.patient.patientId;

    db.get(
        `SELECT * FROM health_profiles WHERE patient_id = ?`,
        [patientId],
        (err, profile) => {
            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (!profile) {
                return res.status(404).json({
                    message: "Health profile not found"
                });
            }

            res.json(profile);
        }
    );
});

module.exports = router;
