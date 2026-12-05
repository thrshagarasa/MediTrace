const express = require("express");
const db = require("../database/db");

const authenticatePatient = require("../middleware/authMiddleware");

const router = express.Router();


// ======================================
// 1. GET PATIENT ACCESS REQUESTS
// ======================================

router.get("/patient/requests", authenticatePatient, (req, res) => {

    const patientId = req.patient.patientId;

    db.all(
        `SELECT
            ar.id AS requestId,
            ar.status,
            ar.requested_at,
            d.full_name AS doctorName,
            d.medical_id AS medicalId,
            d.hospital AS hospital,
            ap.expires_at,
            ap.revoked_at
         FROM access_requests ar
         JOIN doctors d ON ar.doctor_id = d.id
         LEFT JOIN access_permissions ap ON ar.id = ap.request_id
         WHERE ar.patient_id = ?
         ORDER BY ar.requested_at DESC`,

        [patientId],

        (err, requests) => {

            if (err) {
                return res.status(500).json({
                    message: "Could not fetch access requests"
                });
            }

            res.json({ requests });
        }
    );
});


// ======================================
// 2. APPROVE OR REJECT ACCESS REQUEST
// ======================================

router.post(
    "/patient/requests/:id/respond",
    authenticatePatient,
    (req, res) => {

        const patientId = req.patient.patientId;
        const requestId = req.params.id;

        const { action, duration } = req.body;

        if (!["APPROVE", "REJECT"].includes(action)) {
            return res.status(400).json({
                message: "Invalid action"
            });
        }

        if (
            action === "APPROVE" &&
            ![15, 60, 240].includes(Number(duration))
        ) {
            return res.status(400).json({
                message: "Choose 15 minutes, 1 hour or 4 hours"
            });
        }

        db.get(
            `SELECT id, status
             FROM access_requests
             WHERE id = ? AND patient_id = ?`,

            [requestId, patientId],

            (err, request) => {

                if (err) {
                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (!request) {
                    return res.status(404).json({
                        message: "Access request not found"
                    });
                }

                if (request.status !== "PENDING") {
                    return res.status(400).json({
                        message: "This request has already been processed"
                    });
                }

                // REJECT
                if (action === "REJECT") {

                    db.run(
                        `UPDATE access_requests
                         SET status = 'REJECTED'
                         WHERE id = ? AND patient_id = ?
                         AND status = 'PENDING'`,

                        [requestId, patientId],

                        function(updateErr) {

                            if (updateErr) {
                                return res.status(500).json({
                                    message: "Could not reject request"
                                });
                            }

                            if (this.changes === 0) {
                                return res.status(409).json({
                                    message: "Request was already processed"
                                });
                            }

                            res.json({
                                message: "Doctor access request rejected",
                                status: "REJECTED"
                            });
                        }
                    );

                    return;
                }

                // APPROVE
                const expiryTime = new Date(
                    Date.now() + Number(duration) * 60 * 1000
                ).toISOString();

                db.run(
                    `INSERT INTO access_permissions
                     (request_id, expires_at)
                     VALUES (?, ?)`,

                    [requestId, expiryTime],

                    function(insertErr) {

                        if (insertErr) {
                            return res.status(500).json({
                                message: "Could not create access permission"
                            });
                        }

                        db.run(
                            `UPDATE access_requests
                             SET status = 'APPROVED'
                             WHERE id = ? AND patient_id = ?
                             AND status = 'PENDING'`,

                            [requestId, patientId],

                            function(updateErr) {

                                if (updateErr || this.changes === 0) {

                                    db.run(
                                        `DELETE FROM access_permissions
                                         WHERE request_id = ?`,
                                        [requestId]
                                    );

                                    return res.status(409).json({
                                        message: "Request could not be approved"
                                    });
                                }

                                res.json({
                                    message: "Doctor access approved successfully",
                                    status: "APPROVED",
                                    duration: Number(duration) + " minutes",
                                    expiresAt: expiryTime
                                });
                            }
                        );
                    }
                );
            }
        );
    }
);


// ======================================
// 3. PATIENT REVOKES DOCTOR ACCESS
// ======================================

router.post(
    "/patient/requests/:id/revoke",
    authenticatePatient,
    (req, res) => {

        const patientId = req.patient.patientId;
        const requestId = req.params.id;

        db.get(
            `SELECT
                ar.id,
                ar.status,
                ap.revoked_at,
                ap.expires_at
             FROM access_requests ar
             JOIN access_permissions ap
                ON ar.id = ap.request_id
             WHERE ar.id = ?
             AND ar.patient_id = ?`,

            [requestId, patientId],

            (err, permission) => {

                if (err) {
                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (!permission) {
                    return res.status(404).json({
                        message: "Access permission not found"
                    });
                }

                if (permission.status !== "APPROVED") {
                    return res.status(400).json({
                        message: "This request is not approved"
                    });
                }

                if (permission.revoked_at) {
                    return res.status(400).json({
                        message: "Access has already been revoked"
                    });
                }

                db.run(
                    `UPDATE access_permissions
                     SET revoked_at = CURRENT_TIMESTAMP
                     WHERE request_id = ?
                     AND revoked_at IS NULL`,

                    [requestId],

                    function(updateErr) {

                        if (updateErr) {
                            return res.status(500).json({
                                message: "Could not revoke access"
                            });
                        }

                        if (this.changes === 0) {
                            return res.status(409).json({
                                message: "Access could not be revoked"
                            });
                        }

                        res.json({
                            message: "Doctor access revoked successfully",
                            status: "REVOKED"
                        });
                    }
                );
            }
        );
    }
);


module.exports = router;