
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import "../../App.css";

function PatientQR() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  // Retrieve patient information
  let patient = null;
  let healthProfile = {};

  try {
    patient = JSON.parse(
      localStorage.getItem("loggedInPatient") || "null"
    );

    healthProfile = JSON.parse(
      localStorage.getItem("patientHealthProfile") ||
      sessionStorage.getItem("patientHealthProfile") ||
      "{}"
    );
  } catch (err) {
    console.error("Unable to read patient information:", err);
  }

  // Demo patient
  const handleLoadDemoPatient = () => {
    const demoPatient = {
      patientId: "MV360-1795341540126-1901",
      fullName: "Arun Kumar",
      mobile: "9876543210",
      email: "arun@example.com",
    };

    const demoProfile = {
      fullName: "Arun Kumar",
      dateOfBirth: "2002-05-14",
      gender: "Female",
      bloodGroup: "O+",
      hasAllergies: "Yes",
      allergies: "Penicillin - skin rash",
      emergencyContact: "9876543210",
    };

    localStorage.setItem(
      "loggedInPatient",
      JSON.stringify(demoPatient)
    );

    localStorage.setItem(
      "patientHealthProfile",
      JSON.stringify(demoProfile)
    );

    sessionStorage.setItem(
      "patientHealthProfile",
      JSON.stringify(demoProfile)
    );

    window.location.reload();
  };

  // No patient found
  if (!patient || !patient.patientId) {
    return (
      <main className="patient-qr-page">
        <section className="patient-qr-card qr-empty-card">
          <h2>No Patient Record Found</h2>

          <p>
            Please register or log in first to generate your
            MediVault 360 Patient QR Code.
          </p>

          <button
            type="button"
            className="qr-primary-btn"
            onClick={() => navigate("/patient/signup")}
          >
            Create Patient Account
          </button>

          <button
            type="button"
            className="qr-secondary-btn"
            onClick={handleLoadDemoPatient}
          >
            Load Demo Patient
          </button>
        </section>
      </main>
    );
  }

  // Patient details
  const patientName =
    healthProfile.fullName ||
    patient.fullName ||
    "Registered Patient";

  const patientId = patient.patientId;

  const bloodGroup =
    healthProfile.bloodGroup || "Not provided";

  const emergencyContact =
    healthProfile.emergencyContact ||
    patient.mobile ||
    "Not provided";

  const allergies =
    healthProfile.hasAllergies === "Yes"
      ? healthProfile.allergies || "Allergy details not provided"
      : healthProfile.hasAllergies === "No"
        ? "None reported"
        : "Not provided";

  // QR code destination
  const qrUrl = `${window.location.origin}/patient/card?id=${encodeURIComponent(
    patientId
  )}&name=${encodeURIComponent(patientName)}&blood=${encodeURIComponent(
    bloodGroup
  )}&dob=${encodeURIComponent(
    healthProfile.dateOfBirth || ""
  )}&gender=${encodeURIComponent(
    healthProfile.gender || ""
  )}&emergency=${encodeURIComponent(
    emergencyContact
  )}&allergies=${encodeURIComponent(allergies)}`;

  // Download QR code
  const downloadQR = () => {
    const canvas = document.getElementById("patient-qr-code");

    if (!canvas) {
      setError("Unable to download QR code. Please try again.");
      return;
    }

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `MediVault-${patientId}-QR.png`;
    link.click();

    setError("");
  };

  // Share QR link
  const shareQR = async () => {
    setError("");

    try {
      if (navigator.share) {
        await navigator.share({
          title: "MediVault 360 Patient Health Passport",
          text: `Patient QR Health Passport for ${patientName}`,
          url: qrUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(qrUrl);
        setCopied(true);

        window.setTimeout(() => {
          setCopied(false);
        }, 2500);
      } else {
        setError("Sharing is not supported in this browser.");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError("Unable to share the link. Please try again.");
      }
    }
  };

  return (
    <main className="patient-qr-page">
      <section className="patient-qr-card">

        {/* Page Header */}
        <div className="qr-mobile-header">
          <button
            type="button"
            className="qr-top-back"
            onClick={() => navigate("/patient/uploadrecords")}
            aria-label="Go back"
          >
            ←
          </button>

          <h2>Your QR Code</h2>

          <span className="qr-header-space"></span>
        </div>

        {/* Plain QR Code - No Logo Inside */}
        <div className="qr-code-container">
          <QRCodeCanvas
            id="patient-qr-code"
            value={qrUrl}
            size={240}
            level="H"
            includeMargin={true}
          />
        </div>

        {/* Patient Information Card */}
        <div className="qr-patient-profile">

          <div className="qr-avatar">
            <svg
              viewBox="0 0 24 24"
              width="35"
              height="35"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
          </div>

          <div className="qr-profile-details">
            <span className="qr-patient-label">PATIENT</span>

            <h3>{patientName}</h3>

            <p>{patientId}</p>
          </div>
        </div>

        {/* Blood Group and Emergency Contact */}
        <div className="qr-health-details">

          <div className="qr-health-item">
            <div className="qr-health-icon blood-icon">
              ♥
            </div>

            <div>
              <span>Blood Group</span>
              <strong>{bloodGroup}</strong>
            </div>
          </div>

          <div className="qr-health-divider"></div>

          <div className="qr-health-item">
            <div className="qr-health-icon phone-icon">
              ☎
            </div>

            <div>
              <span>Emergency Contact</span>
              <strong>{emergencyContact}</strong>
            </div>
          </div>
        </div>

        {/* Scan Information */}
        <div className="qr-instruction">
          <span className="qr-security-icon">✓</span>

          <p>
            Scan this QR with a MediVault Doctor Scanner to
            securely access your medical history.
          </p>
        </div>

        {/* Download and Share */}
        <div className="qr-mobile-actions">

          <button
            type="button"
            className="qr-download-btn"
            onClick={downloadQR}
          >
            <span>↓</span>
            Download
          </button>

          <button
            type="button"
            className="qr-share-btn"
            onClick={shareQR}
          >
            <span>↗</span>
            {copied ? "Copied!" : "Share"}
          </button>

        </div>

        {error && (
          <p className="qr-copy-error" role="alert">
            {error}
          </p>
        )}

        {/* Back to Medical Records */}
        <button
          type="button"
          className="qr-back-button"
          onClick={() => navigate("/patient/uploadrecords")}
        >
          <span>←</span>
          Back to Medical Records
        </button>

      </section>
    </main>
  );
}

export default PatientQR;
