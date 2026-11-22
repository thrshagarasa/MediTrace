
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import "../../App.css";

function QRScanner() {
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const fileInputRef = useRef(null);

  const [scanner, setScanner] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [manualId, setManualId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Extract patient ID from QR content
  const getPatientId = (value) => {
    try {
      const parsedUrl = new URL(value);
      const id = parsedUrl.searchParams.get("id");

      if (id) return id;
    } catch {
      // QR may contain a plain patient ID
    }

    try {
      const data = JSON.parse(value);
      if (data.patientId) return data.patientId;
    } catch {
      // Not JSON
    }

    return value.trim();
  };

  // Open patient medical card
  const openPatientCard = (value) => {
    const patientId = getPatientId(value);

    if (!patientId) {
      setError("Invalid QR code. Patient ID not found.");
      return;
    }

    stopCamera();

    navigate(
      `/patient/card?id=${encodeURIComponent(patientId)}`
    );
  };

  // Stop camera
  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch {
        // Scanner may already be stopped
      }

      try {
        scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }

      scannerRef.current = null;
    }

    setScanner(null);
    setCameraActive(false);
  };

  // Start live camera
  const startCamera = async () => {
    setError("");
    setMessage("");

    try {
      if (scannerRef.current) {
        await stopCamera();
      }

      const qrScanner = new Html5Qrcode("doctor-qr-reader");
      scannerRef.current = qrScanner;

      await qrScanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1,
        },
        (decodedText) => {
          openPatientCard(decodedText);
        },
        () => {
          // Ignore frames without a QR code
        }
      );

      setScanner(qrScanner);
      setCameraActive(true);
      setMessage("Camera is active. Position the QR code inside the frame.");
    } catch (err) {
      scannerRef.current = null;
      setCameraActive(false);

      setError(
        "Could not access the camera. Allow camera permission or upload a QR image."
      );
    }
  };

  // Upload and scan QR image
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    try {
      const imageScanner = new Html5Qrcode("doctor-qr-reader");

      const decodedText = await imageScanner.scanFile(file, true);

      openPatientCard(decodedText);
    } catch {
      setError("Unable to read the QR code. Please upload a clear QR image.");
    } finally {
      event.target.value = "";
    }
  };

  // Manual Patient ID
  const handleManualSearch = (event) => {
    event.preventDefault();

    const id = manualId.trim();

    if (!id) {
      setError("Please enter a Patient ID.");
      return;
    }

    setError("");
    openPatientCard(id);
  };

  // Clean up camera when leaving page
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .catch(() => {})
          .finally(() => {
            try {
              scannerRef.current?.clear();
            } catch {
              // Ignore cleanup errors
            }
            scannerRef.current = null;
          });
      }
    };
  }, []);

  return (
    <main className="doctor-scanner-page">
      <section className="doctor-scanner-card">

        {/* Back Navigation */}
        <button
          type="button"
          className="doctor-scanner-back"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>

        {/* Header */}
        <header className="doctor-scanner-header">
          <span className="doctor-scanner-badge">
            MEDIVAULT 360 · HEALTHCARE PROVIDER
          </span>

          <div className="doctor-scanner-icon">
            <span>▦</span>
          </div>

          <h1>Doctor QR Scanner</h1>

          <p>
            Scan a patient's MediVault 360 QR code to access
            their authorized medical information.
          </p>
        </header>

        {/* Scanning Options */}
        <div className="doctor-scanner-options">

          <button
            type="button"
            className={`doctor-option-btn ${cameraActive ? "active" : ""}`}
            onClick={startCamera}
            disabled={cameraActive}
          >
            <span>◉</span>
            Live Camera
          </button>

          <button
            type="button"
            className="doctor-option-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <span>↑</span>
            Upload QR Image
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageUpload}
          />
        </div>

        {/* Camera Scanner Frame */}
        <div className="doctor-camera-section">
          <div className="doctor-camera-heading">
            <h3>Scan Patient QR Code</h3>
            <span className={cameraActive ? "camera-live" : "camera-idle"}>
              {cameraActive ? "LIVE" : "READY"}
            </span>
          </div>

          <div className="doctor-camera-frame">
            <div id="doctor-qr-reader"></div>

            {!cameraActive && (
              <div className="doctor-camera-placeholder">
                <span>▦</span>
                <strong>Camera Preview</strong>
                <p>
                  Click Live Camera to start scanning.
                </p>
              </div>
            )}
          </div>

          {cameraActive && (
            <button
              type="button"
              className="doctor-stop-camera"
              onClick={stopCamera}
            >
              Stop Camera
            </button>
          )}

          {message && (
            <p className="doctor-scanner-message">
              {message}
            </p>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="doctor-scanner-error" role="alert">
            {error}
          </div>
        )}

        {/* Divider */}
        <div className="doctor-scanner-divider">
          <span>OR ENTER PATIENT DETAILS</span>
        </div>

        {/* Manual Patient ID */}
        <form
          className="doctor-manual-form"
          onSubmit={handleManualSearch}
        >
          <label htmlFor="manualPatientId">
            Patient ID
          </label>

          <input
            id="manualPatientId"
            type="text"
            placeholder="Enter MediVault Patient ID"
            value={manualId}
            onChange={(event) => {
              setManualId(event.target.value);
              setError("");
            }}
          />

          <button type="submit">
            Search Patient →
          </button>
        </form>

        {/* Patient QR Link */}
        <button
          type="button"
          className="doctor-view-qr-btn"
          onClick={() => navigate("/patient/qr")}
        >
          View Patient QR Code
        </button>

        {/* Security Note */}
        <div className="doctor-scanner-security">
          <span>🔒</span>
          Patient medical information should only be accessed
          with proper authorization and consent.
        </div>

      </section>
    </main>
  );
}

export default QRScanner;
