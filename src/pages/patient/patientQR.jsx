import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import "../../App.css";

function PatientQR() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // Retrieve logged-in patient details
  let patient = null;
  try {
    patient = JSON.parse(localStorage.getItem("loggedInPatient") || "null");
  } catch (error) {
    console.error("Unable to read patient details:", error);
  }

  // Retrieve health profile details
  let healthProfile = {};
  try {
    healthProfile = JSON.parse(
      localStorage.getItem("patientHealthProfile") ||
      sessionStorage.getItem("patientHealthProfile") ||
      "{}"
    );
  } catch (error) {
    console.error("Unable to read health profile details:", error);
  }

  // Allow generating a quick demo patient if none exists
  const handleLoadDemoPatient = () => {
    const demoPatient = {
      patientId: `MV360-${Date.now().toString().slice(-6)}-9021`,
      fullName: "Ananya Sharma",
      mobile: "9876543210",
      email: "ananya.sharma@example.com",
    };
    const demoProfile = {
      fullName: "Ananya Sharma",
      dateOfBirth: "2002-05-14",
      gender: "Female",
      bloodGroup: "O+",
      hasAllergies: "Yes",
      allergies: "Penicillin - skin rash",
      emergencyContact: "9876543210",
    };

    localStorage.setItem("loggedInPatient", JSON.stringify(demoPatient));
    localStorage.setItem("patientHealthProfile", JSON.stringify(demoProfile));
    sessionStorage.setItem("patientHealthProfile", JSON.stringify(demoProfile));
    window.location.reload();
  };

  if (!patient || !patient.patientId) {
    return (
      <main className="patient-qr-page">
        <div className="patient-qr-card">
          <div className="qr-empty-icon">🪪</div>
          <h2>No Patient Record Found</h2>
          <p className="qr-subtitle">
            Please register or log in first to generate your unique MediVault 360
            QR health passport.
          </p>

          <button
            type="button"
            className="qr-primary-btn"
            onClick={() => navigate("/patient/signup")}
          >
            Create New Account
          </button>

          <button
            type="button"
            className="qr-secondary-btn"
            onClick={handleLoadDemoPatient}
            style={{ marginTop: "12px" }}
          >
            Load Demo Patient
          </button>
        </div>
      </main>
    );
  }

  // Generate universal web URL for the QR code
  // Any smartphone camera or scanner opening this link will display the full patient card
  const origin = window.location.origin;
  const qrUrl = `${origin}/patient/card?id=${encodeURIComponent(
    patient.patientId
  )}&name=${encodeURIComponent(
    healthProfile.fullName || patient.fullName || "Patient"
  )}&blood=${encodeURIComponent(
    healthProfile.bloodGroup || "O+"
  )}&dob=${encodeURIComponent(
    healthProfile.dateOfBirth || "2002-05-14"
  )}&gender=${encodeURIComponent(
    healthProfile.gender || "Female"
  )}&emergency=${encodeURIComponent(
    healthProfile.emergencyContact || patient.mobile || "9876543210"
  )}&allergies=${encodeURIComponent(
    healthProfile.hasAllergies === "Yes"
      ? healthProfile.allergies || "Penicillin - skin rash"
      : "None reported"
  )}`;

  // Download QR code canvas as PNG
  const downloadQR = () => {
    const canvas = document.querySelector("#patient-qr-code");
    if (!canvas) return;

    const image = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = image;
    link.download = `MediVault-${patient.patientId}-QR.png`;
    link.click();
  };

  // Copy shareable medical card link
  const copyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <main className="patient-qr-page">
      <div className="patient-qr-card">
        {/* Header */}
        <div className="qr-card-header">
          <span className="qr-badge">Digital Health Passport</span>
          <h2>Your Patient QR Code</h2>
          <p className="qr-subtitle">
            Scan with any smartphone camera or MediVault Doctor Scanner to view
            verified medical records & emergency info.
          </p>
        </div>

        {/* QR Code Graphic Box */}
        <div className="qr-code-container">
          <QRCodeCanvas
            id="patient-qr-code"
            value={qrUrl}
            size={230}
            level="H"
            includeMargin={true}
          />
        </div>

        {/* Patient Credentials */}
        <div className="qr-patient-meta">
          <span className="qr-patient-label">PATIENT IDENTIFIER</span>
          <h3 className="qr-patient-id">{patient.patientId}</h3>
          <p className="qr-patient-name">
            {healthProfile.fullName || patient.fullName || "Registered Patient"}
          </p>
          <div className="qr-vital-tag">
            <span>Blood Group: <strong>{healthProfile.bloodGroup || "O+"}</strong></span>
            <span>•</span>
            <span>Emergency: <strong>{healthProfile.emergencyContact || patient.mobile || "9876543210"}</strong></span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="qr-actions-stack">
          {/* Download QR Button */}
          <button
            type="button"
            className="qr-primary-btn"
            onClick={downloadQR}
          >
            ⬇️ Download QR Code (PNG)
          </button>

          {/* Direct Preview of Scanned Card */}
          <button
            type="button"
            className="qr-action-btn"
            onClick={() => navigate(`/patient/card?id=${encodeURIComponent(patient.patientId)}`)}
          >
            📱 Test / Open Scanned Medical Card
          </button>

          {/* Open Doctor Scanner */}
          <button
            type="button"
            className="qr-action-btn"
            onClick={() => navigate("/doctor/scanner")}
          >
            📷 Open Doctor QR Scanner
          </button>

          {/* Copy Link */}
          <button
            type="button"
            className="qr-secondary-btn"
            onClick={copyLink}
          >
            {copied ? "✓ Medical Link Copied!" : "📋 Copy Shareable Health Link"}
          </button>
        </div>

        {/* Back Button */}
        <button
          type="button"
          className="qr-back-button"
          onClick={() => navigate("/patient/uploadrecords")}
        >
          &#8592; Back to Medical Records
        </button>
      </div>
    </main>
  );
}

export default PatientQR;
