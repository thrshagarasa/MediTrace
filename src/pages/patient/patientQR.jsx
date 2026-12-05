import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../App.css";

function PatientQR() {
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const generateQR = async () => {
      try {
        const savedPatient = JSON.parse(
          localStorage.getItem("loggedInPatient") || "null"
        );

        const token = localStorage.getItem("patientToken");

        if (!savedPatient || !token) {
          throw new Error("Please log in first.");
        }

        setPatient(savedPatient);

        const response = await fetch(
          "http://localhost:5000/api/qr/generate",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "QR generation failed.");
        }

        setQrCode(data.qrCode);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    generateQR();
  }, []);

  const downloadQR = () => {
    if (!qrCode) return;

    const link = document.createElement("a");
    link.href = qrCode;
    link.download = `MediVault-${patient.patientId}-QR.png`;
    link.click();
  };

  const shareQR = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(qrCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } else {
        setError("Sharing is not supported in this browser.");
      }
    } catch {
      setError("Unable to share QR code.");
    }
  };

  if (loading) {
    return (
      <main className="patient-qr-page">
        <section className="patient-qr-card">
          <h2>Generating Your QR Code...</h2>
          <p>Please wait.</p>
        </section>
      </main>
    );
  }

  if (!patient || !qrCode) {
    return (
      <main className="patient-qr-page">
        <section className="patient-qr-card qr-empty-card">
          <h2>Unable to Generate QR Code</h2>
          <p>{error}</p>

          <button
            className="qr-primary-btn"
            onClick={() => navigate("/patient/login")}
          >
            Go to Login
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="patient-qr-page">
      <section className="patient-qr-card">

        <div className="qr-mobile-header">
          <button
            type="button"
            className="qr-top-back"
            onClick={() => navigate("/patient/uploadrecords")}
          >
            ←
          </button>

          <h2>Your QR Code</h2>
          <span className="qr-header-space"></span>
        </div>

        <div className="qr-code-container">
          <img
            src={qrCode}
            alt="Secure Patient QR Code"
            width="240"
            height="240"
          />
        </div>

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
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
          </div>

          <div className="qr-profile-details">
            <span className="qr-patient-label">PATIENT</span>
            <h3>{patient.fullName || "Registered Patient"}</h3>
            <p>{patient.patientId}</p>
          </div>
        </div>

        <div className="qr-instruction">
          <span className="qr-security-icon">✓</span>

          <p>
            Scan this QR using a MediVault Doctor Scanner.
            Doctors must request your permission before
            accessing your medical history.
          </p>
        </div>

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
            {copied ? "Copied!" : "Copy QR"}
          </button>
        </div>

        {error && (
          <p className="qr-copy-error" role="alert">
            {error}
          </p>
        )}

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