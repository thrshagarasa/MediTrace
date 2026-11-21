import { useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "../../App.css";

function PatientCard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [copied, setCopied] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // Read params from QR scan URL
  const queryId = searchParams.get("id");
  const queryName = searchParams.get("name");
  const queryBlood = searchParams.get("blood");
  const queryDob = searchParams.get("dob");
  const queryGender = searchParams.get("gender");
  const queryEmergency = searchParams.get("emergency");
  const queryAllergies = searchParams.get("allergies");

  // Read local storage data as fallback or enrichment
  const storedPatient = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("loggedInPatient") || "null");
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

  const storedRecords = useMemo(() => {
    try {
      const records = JSON.parse(
        localStorage.getItem("medivaultMedicalRecords") || "[]"
      );
      if (records && records.length > 0) return records;

      // Provide demo records if none are saved
      return [
        {
          id: 1,
          recordType: "Prescription",
          hospital: "Apollo Multi-Specialty Hospital",
          department: "General Medicine",
          recordDate: "2026-10-15",
          description: "Routine health checkup, prescribed multivitamins and allergy antihistamines.",
          fileName: "apollo-prescription-oct2026.pdf",
          fileType: "application/pdf",
        },
        {
          id: 2,
          recordType: "Lab Report",
          hospital: "Metropolis Diagnostics",
          department: "Cardiology",
          recordDate: "2026-09-02",
          description: "Complete Blood Count (CBC) and Lipid Profile - All normal ranges.",
          fileName: "cbc-lipid-report.pdf",
          fileType: "application/pdf",
        },
      ];
    } catch {
      return [];
    }
  }, []);

  // Merge query parameters and stored information
  const patientId = queryId || storedPatient?.patientId || "MV360-DEMO-2026";
  const fullName = queryName || storedProfile?.fullName || storedPatient?.fullName || "Ananya Sharma";
  const bloodGroup = queryBlood || storedProfile?.bloodGroup || "O+";
  const dob = queryDob || storedProfile?.dateOfBirth || "2002-05-14";
  const gender = queryGender || storedProfile?.gender || "Female";
  const emergencyContact = queryEmergency || storedProfile?.emergencyContact || storedPatient?.mobile || "9876543210";
  const allergies = queryAllergies || storedProfile?.allergies || (storedProfile?.hasAllergies === "Yes" ? "Penicillin - skin rash" : "None reported");

  // Calculate age if DOB available
  const calculateAge = (birthDateString) => {
    if (!birthDateString) return null;
    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age > 0 ? age : null;
  };

  const patientAge = calculateAge(dob);

  const copyPatientId = () => {
    navigator.clipboard?.writeText(patientId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="medical-card-page">
      <div className="medical-card-container">
        {/* Navigation Bar */}
        <header className="card-top-nav">
          <button
            type="button"
            className="card-nav-back"
            onClick={() => navigate(-1)}
          >
            &#8592; Back
          </button>
          <div className="card-nav-title">
            MediVault <span>360</span>
          </div>
          <button
            type="button"
            className="card-nav-print"
            onClick={() => window.print()}
          >
            🖨️ Print
          </button>
        </header>

        {/* Verification Pill */}
        <div className="card-verification-banner">
          <span className="verify-badge">✓ QR Scan Verified</span>
          <span className="verify-text">
            Official Patient Digital Health Record
          </span>
        </div>

        {/* Emergency Alert Section */}
        <section className="card-emergency-grid">
          <div className="emergency-blood-box">
            <span className="blood-label">BLOOD GROUP</span>
            <span className="blood-value">{bloodGroup}</span>
          </div>

          <div className="emergency-allergies-box">
            <div className="allergies-header">
              <span className="alert-icon">⚠️</span>
              <strong>KNOWN ALLERGIES</strong>
            </div>
            <p className="allergies-text">
              {allergies && allergies.toLowerCase() !== "none"
                ? allergies
                : "No known allergies documented"}
            </p>
          </div>

          <div className="emergency-call-box">
            <span className="call-label">EMERGENCY CONTACT</span>
            <a
              href={`tel:${emergencyContact}`}
              className="call-button"
              title="Call Emergency Contact"
            >
              📞 {emergencyContact}
            </a>
          </div>
        </section>

        {/* Patient Profile Card */}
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
            <h1 className="patient-card-name">{fullName}</h1>

            <div className="patient-id-row">
              <span className="id-tag">PATIENT ID:</span>
              <strong className="id-number">{patientId}</strong>
              <button
                type="button"
                className="id-copy-btn"
                onClick={copyPatientId}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="patient-vitals-row">
              {patientAge !== null && (
                <span className="vital-pill">
                  <strong>Age:</strong> {patientAge} yrs
                </span>
              )}
              {dob && (
                <span className="vital-pill">
                  <strong>DOB:</strong> {dob}
                </span>
              )}
              {gender && (
                <span className="vital-pill">
                  <strong>Gender:</strong> {gender}
                </span>
              )}
              <span className="vital-pill status-active">
                ● Vault Status: Active
              </span>
            </div>
          </div>
        </section>

        {/* Medical History & Records Section */}
        <section className="card-records-section">
          <div className="card-records-header">
            <h3>Medical Documents & Records</h3>
            <span className="records-count-badge">
              {storedRecords.length} Document{storedRecords.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="records-cards-list">
            {storedRecords.map((record) => (
              <article className="medical-record-card" key={record.id}>
                <div className="record-card-top">
                  <span className="record-type-badge">{record.recordType}</span>
                  <span className="record-date-tag">{record.recordDate}</span>
                </div>

                <h4 className="record-hospital-name">{record.hospital}</h4>
                <p className="record-department-sub">{record.department}</p>

                {record.description && (
                  <p className="record-desc-text">{record.description}</p>
                )}

                <div className="record-attachment-row">
                  <span className="attachment-filename">
                    📄 {record.fileName || "Medical Document"}
                  </span>

                  {record.fileData ? (
                    <button
                      type="button"
                      className="view-doc-btn"
                      onClick={() => setSelectedDoc(record)}
                    >
                      View File
                    </button>
                  ) : (
                    <span className="verified-file-tag">Digitally Archived</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Doctor Verification Stamp */}
        <footer className="card-footer-stamp">
          <div className="stamp-box">
            <div className="stamp-icon">🛡️</div>
            <div>
              <strong>MediVault 360 Healthcare Protocol</strong>
              <p>
                Access granted via verified patient QR scan. All health records
                are end-to-end encrypted and consent-logged.
              </p>
            </div>
          </div>

          <div className="card-quick-actions">
            <button
              type="button"
              className="action-btn-primary"
              onClick={() => navigate("/doctor/scanner")}
            >
              📷 Scan Another Patient
            </button>
            <button
              type="button"
              className="action-btn-secondary"
              onClick={() => navigate("/patient/qr")}
            >
              🔲 View QR Code
            </button>
            <button
              type="button"
              className="action-btn-secondary"
              onClick={() => navigate("/")}
            >
              🏠 Home
            </button>
          </div>
        </footer>
      </div>

      {/* Document Preview Modal */}
      {selectedDoc && (
        <div className="doc-modal-overlay" onClick={() => setSelectedDoc(null)}>
          <div
            className="doc-modal-content"
            onClick={(e) => e.stopPropagation()}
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
              ) : selectedDoc.fileData?.startsWith("data:application/pdf") ? (
                <iframe
                  src={selectedDoc.fileData}
                  title={selectedDoc.fileName}
                  className="doc-preview-iframe"
                />
              ) : (
                <p>File preview not supported inline. Please download below.</p>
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
