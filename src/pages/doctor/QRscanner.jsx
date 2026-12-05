import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import "../../App.css";

function QRScanner() {
  const navigate = useNavigate();

  const scannerRef = useRef(null);
  const fileInputRef = useRef(null);
  const processingRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Stop camera
  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }

        scannerRef.current.clear();
      } catch (err) {
        console.log("Scanner cleanup:", err.message);
      }

      scannerRef.current = null;
    }

    setCameraActive(false);
  };

  // Send scanned QR token to backend
  const sendAccessRequest = async (value) => {
    if (processingRef.current) return;

    processingRef.current = true;

    setError("");
    setMessage("");
    setLoading(true);

    await stopCamera();

    try {
      const doctorToken = localStorage.getItem("doctorToken");

      if (!doctorToken) {
        throw new Error("Please log in as a doctor first.");
      }

      const qrToken = value.trim();

      if (!qrToken.startsWith("MV360:")) {
        throw new Error("Invalid QR code. Please scan a MediVault QR code.");
      }

      const response = await fetch(
        "http://localhost:5000/api/qr/scan",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${doctorToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            qrToken: qrToken
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Access request failed.");
      }

      setMessage(
        "Success! Your access request has been sent to the patient. Waiting for approval."
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      processingRef.current = false;
    }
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
          aspectRatio: 1
        },
        (decodedText) => {
          sendAccessRequest(decodedText);
        },
        () => {}
      );

      setCameraActive(true);
      setMessage("Camera active. Scan the patient's QR code.");

    } catch (err) {
      scannerRef.current = null;
      setCameraActive(false);

      setError(
        "Could not access camera. Allow camera permission or upload a QR image."
      );
    }
  };

  // Upload QR image
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    try {
      const imageScanner = new Html5Qrcode("doctor-qr-reader");

      const decodedText = await imageScanner.scanFile(file, true);

      await sendAccessRequest(decodedText);

      imageScanner.clear();

    } catch (err) {
      setError(
        err.message || "Unable to read QR code. Please upload a clear image."
      );
    } finally {
      event.target.value = "";
    }
  };

  // Manual QR token entry
  const handleManualSubmit = (event) => {
    event.preventDefault();

    if (!manualToken.trim()) {
      setError("Please enter the QR token.");
      return;
    }

    sendAccessRequest(manualToken);
  };

  // Cleanup camera
  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner) {
        if (scanner.isScanning) {
          scanner.stop()
            .then(() => scanner.clear())
            .catch(() => {});
        } else {
          try {
            scanner.clear();
          } catch {}
        }

        scannerRef.current = null;
      }
    };
  }, []);

  return (
    <main className="doctor-scanner-page">
      <section className="doctor-scanner-card">

        <button
          type="button"
          className="doctor-scanner-back"
          onClick={() => navigate("/doctor/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <header className="doctor-scanner-header">

          <span className="doctor-scanner-badge">
            MEDIVAULT 360 · HEALTHCARE PROVIDER
          </span>

          <div className="doctor-scanner-icon">
            <span>▦</span>
          </div>

          <h1>Doctor QR Scanner</h1>

          <p>
            Scan a patient's MediVault QR code to request
            permission to access their medical records.
          </p>

        </header>

        <div className="doctor-scanner-options">

          <button
            type="button"
            className={`doctor-option-btn ${cameraActive ? "active" : ""}`}
            onClick={startCamera}
            disabled={cameraActive || loading}
          >
            ◉ Live Camera
          </button>

          <button
            type="button"
            className="doctor-option-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
          >
            ↑ Upload QR Image
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageUpload}
          />

        </div>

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
                <p>Click Live Camera to start scanning.</p>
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

        </div>

        {loading && (
          <p className="doctor-scanner-message">
            Validating QR code and sending request...
          </p>
        )}

        {message && (
          <div className="doctor-scanner-message">
            {message}
          </div>
        )}

        {error && (
          <div className="doctor-scanner-error" role="alert">
            {error}
          </div>
        )}

        <div className="doctor-scanner-divider">
          <span>OR ENTER QR TOKEN</span>
        </div>

        <form
          className="doctor-manual-form"
          onSubmit={handleManualSubmit}
        >

          <label htmlFor="manualQrToken">
            Patient QR Token
          </label>

          <input
            id="manualQrToken"
            type="text"
            placeholder="MV360:Enter QR token"
            value={manualToken}
            onChange={(event) => {
              setManualToken(event.target.value);
              setError("");
            }}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Send Access Request →"}
          </button>

        </form>

        <div className="doctor-scanner-security">
          🔒 Patient approval is required before medical records
          can be accessed.
        </div>

      </section>
    </main>
  );
}

export default QRScanner;