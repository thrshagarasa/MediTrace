
import { useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "../../App.css";

function PatientCard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [copied, setCopied] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // QR URL details
  const queryId = searchParams.get("id");
  const queryName = searchParams.get("name");
  const queryBlood = searchParams.get("blood");
  const queryDob = searchParams.get("dob");
  const queryGender = searchParams.get("gender");
  const queryEmergency = searchParams.get("emergency");
  const queryAllergies = searchParams.get("allergies");

  // Stored patient information
  const storedPatient = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("loggedInPatient") || "null"
      );
    } catch {
      return null;
    }
  }, []);

  const storedProfile = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("patientHealthProfile") ||
        sessionStorage.getItem("patientHealthProfile") ||
        "null"
      );
    } catch {
      return null;
    }
  }, []);

  const storedPhoto = useMemo(() => {
    return (
      localStorage.getItem("patientPhoto") ||
      sessionStorage.getItem("patientPhoto") ||
      ""
    );
  }, []);

  // Medical records
  const storedRecords = useMemo(() => {
    try {
      const records = JSON.parse(
        localStorage.getItem("medivaultMedicalRecords") || "[]"
      );

      if (records.length > 0) return records;

      return [
        {
          id: 1,
          recordType: "Prescription",
          hospital: "Apollo Multi-Specialty Hospital",
          department: "General Medicine",
          recordDate: "2026-10-15",
          description:
            "Routine health checkup and prescribed medication.",
          fileName: "apollo-prescription-oct2026.pdf",
          fileType: "application/pdf",
        },
        {
          id: 2,
          recordType: "Lab Report",
          hospital: "Metropolis Diagnostics",
          department: "Cardiology",
          recordDate: "2026-09-02",
          description:
            "Complete Blood Count (CBC) and Lipid Profile.",
          fileName: "cbc-lipid-report.pdf",
          fileType: "application/pdf",
        },
      ];
    } catch {
      return [];
    }
  }, []);

  // Combine QR and saved details
  const patientId =
    queryId || storedPatient?.patientId || "MV360-DEMO-2026";

  const fullName =
    queryName ||
    storedProfile?.fullName ||
    storedPatient?.fullName ||
    "Ananya Sharma";

  const bloodGroup =
    queryBlood || storedProfile?.bloodGroup || "O+";

  const dob =
    queryDob || storedProfile?.dateOfBirth || "2002-05-14";

  const gender =
    queryGender || storedProfile?.gender || "Female";

  const emergencyContact =
    queryEmergency ||
    storedProfile?.emergencyContact ||
    storedPatient?.mobile ||
    "9876543210";

  const allergies =
    queryAllergies ||
    storedProfile?.allergies ||
    (storedProfile?.hasAllergies === "Yes"
      ? "Penicillin - skin rash"
      : "None reported");

  const hasAllergies =
    allergies &&
    !["none", "none reported", "no known allergies"].includes(
      allergies.trim().toLowerCase()
    );

  // Calculate age
  const calculateAge = (birthDateString) => {
    if (!birthDateString) return null;

    const birthDate = new Date(birthDateString);

    if (isNaN(birthDate.getTime())) return null;

    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference =
      today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 &&
        today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age >= 0 ? age : null;
  };

  const patientAge = calculateAge(dob);

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not provided";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Copy Patient ID
  const copyPatientId = async () => {
    try {
      await navigator.clipboard.writeText(patientId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // View selected medical document
  const openDocument = (record) => {
    if (record.fileData) {
      setSelectedDoc(record);
    }
  };

  return (
    <main className="medical-card-page">
      <div className="medical-card-container">

        {/* Navigation */}
        <header className="card-top-nav">
          <button
            type="button"
            className="card-nav-back"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>

          <div className="card-nav-title">
            MediVault <span>360</span>
          </div>

          <button
            type="button"
            className="card-nav-print"
            onClick={() => window.print()}
          >
            <span>▣</span> Print
          </button>
        </header>

        {/* Verification Banner */}
        <div className="card-verification-banner">
          <div className="verify-badge">
            <span>✓</span> QR Scan Verified
          </div>

          <p>Official Patient Digital Health Record</p>
        </div>

        {/* Patient Profile */}
        <section className="card-patient-profile">

          <div className="patient-avatar-wrap">
            {storedPhoto ? (
              <img
                src={storedPhoto}
                alt={fullName}
                className="patient-avatar-img"
              />
            ) : (
              <div className="patient-avatar-fallback">
                {fullName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="patient-meta-details">
            <span className="patient-profile-label">
              PATIENT INFORMATION
            </span>

            <h1 className="patient-card-name">
              {fullName}
            </h1>

            <div className="patient-id-row">
              <span className="id-tag">PATIENT ID</span>

              <strong className="id-number">
                {patientId}
              </strong>

              <button
                type="button"
                className="id-copy-btn"
                onClick={copyPatientId}
              >
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>

            <div className="patient-vitals-row">
              {patientAge !== null && (
                <span className="vital-pill">
                  <strong>Age</strong> {patientAge} yrs
                </span>
              )}

              {dob && (
                <span className="vital-pill">
                  <strong>DOB</strong> {formatDate(dob)}
                </span>
              )}

              {gender && (
                <span className="vital-pill">
                  <strong>Gender</strong> {gender}
                </span>
              )}

              <span className="vital-pill status-active">
                ● Vault Active
              </span>
            </div>
          </div>
        </section>

        {/* Emergency Information */}
        <section className="card-emergency-grid">

          <div className="emergency-blood-box">
            <div className="emergency-card-icon blood-icon">
              ♥
            </div>

            <div>
              <span className="blood-label">
                BLOOD GROUP
              </span>

              <strong className="blood-value">
                {bloodGroup}
              </strong>
            </div>
          </div>

          <div
            className={`emergency-allergies-box ${
              hasAllergies ? "has-allergies" : "no-allergies"
            }`}
          >
            <div className="allergies-header">
              <span className="alert-icon">
                {hasAllergies ? "⚠" : "✓"}
              </span>

              <strong>
                {hasAllergies
                  ? "KNOWN ALLERGIES"
                  : "ALLERGY STATUS"}
              </strong>
            </div>

            <p className="allergies-text">
              {hasAllergies
                ? allergies
                : "No known allergies documented"}
            </p>
          </div>

          <div className="emergency-call-box">
            <div className="emergency-card-icon phone-icon">
              ☎
            </div>

            <div>
              <span className="call-label">
                EMERGENCY CONTACT
              </span>

              <a
                href={`tel:${emergencyContact}`}
                className="call-button"
              >
                {emergencyContact}
              </a>
            </div>
          </div>

        </section>

        {/* Medical Records */}
        <section className="card-records-section">

          <div className="card-records-header">
            <div>
              <span className="records-section-label">
                HEALTHCARE HISTORY
              </span>

              <h2>Medical Documents & Records</h2>
            </div>

            <span className="records-count-badge">
              {storedRecords.length} Documents
            </span>
          </div>

          {storedRecords.length > 0 ? (
            <div className="records-cards-list">

              {storedRecords.map((record, index) => (
                <article
                  className="medical-record-card"
                  key={record.id || index}
                >
                  <div className="record-card-top">
                    <span className="record-type-badge">
                      {record.recordType || "Medical Record"}
                    </span>

                    <span className="record-date-tag">
                      {formatDate(record.recordDate)}
                    </span>
                  </div>

                  <h3 className="record-hospital-name">
                    {record.hospital || "Hospital not specified"}
                  </h3>

                  <p className="record-department-sub">
                    {record.department || "Department not specified"}
                  </p>

                  {record.description && (
                    <p className="record-desc-text">
                      {record.description}
                    </p>
                  )}

                  <div className="record-attachment-row">
                    <div className="attachment-info">
                      <span className="attachment-icon">
                        ▤
                      </span>

                      <span className="attachment-filename">
                        {record.fileName || "Medical Document"}
                      </span>
                    </div>

                    {record.fileData ? (
                      <button
                        type="button"
                        className="view-doc-btn"
                        onClick={() => openDocument(record)}
                      >
                        View File →
                      </button>
                    ) : (
                      <span className="verified-file-tag">
                        ✓ Archived
                      </span>
                    )}
                  </div>
                </article>
              ))}

            </div>
          ) : (
            <div className="no-records-message">
              <span>▤</span>
              <strong>No medical records available</strong>
              <p>Medical documents will appear here after upload.</p>
            </div>
          )}

        </section>

        {/* Security Footer */}
        <footer className="card-footer-stamp">

          <div className="stamp-box">
            <div className="stamp-icon">
              🔒
            </div>

            <div>
              <strong>MediVault 360 Healthcare Protocol</strong>

              <p>
                Patient records should only be accessed with
                proper authorization and consent.
              </p>
            </div>
          </div>

          {/* Navigation Actions */}
          <div className="card-quick-actions">

            <button
              type="button"
              className="action-btn-primary"
              onClick={() => navigate("/doctor/scanner")}
            >
              Scan Another Patient →
            </button>

            <button
              type="button"
              className="action-btn-secondary"
              onClick={() => navigate("/patient/qr")}
            >
              View QR Code
            </button>

            <button
              type="button"
              className="action-btn-secondary"
              onClick={() => navigate("/")}
            >
              Home
            </button>

          </div>
        </footer>

      </div>

      {/* Document Preview Modal */}
      {selectedDoc && (
        <div
          className="doc-modal-overlay"
          onClick={() => setSelectedDoc(null)}
        >
          <div
            className="doc-modal-content"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="doc-modal-header">
              <h3>{selectedDoc.fileName}</h3>

              <button
                type="button"
                className="doc-modal-close"
                onClick={() => setSelectedDoc(null)}
              >
                ✕
              </button>
            </div>

            <div className="doc-modal-body">
              {selectedDoc.fileData?.startsWith("data:image/") ? (
                <img
                  src={selectedDoc.fileData}
                  alt={selectedDoc.fileName}
                  className="doc-preview-img"
                />
              ) : selectedDoc.fileData?.startsWith(
                  "data:application/pdf"
                ) ? (
                <iframe
                  src={selectedDoc.fileData}
                  title={selectedDoc.fileName}
                  className="doc-preview-iframe"
                />
              ) : (
                <p>
                  File preview is not supported. Please download the file.
                </p>
              )}
            </div>

            <div className="doc-modal-footer">
              <a
                href={selectedDoc.fileData}
                download={selectedDoc.fileName}
                className="doc-download-btn"
              >
                Download Document
              </a>

              <button
                type="button"
                className="doc-close-btn"
                onClick={() => setSelectedDoc(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </main>
  );
}

export default PatientCard;
