import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import "../../App.css";

function DoctorQRScanner() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("camera"); // "camera" | "upload" | "manual"
  const [scanStatus, setScanStatus] = useState("idle"); // "idle" | "scanning" | "success" | "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [manualInput, setManualInput] = useState("");
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");

  const scannerRef = useRef(null);
  const isScanningRef = useRef(false);

  // Play an audio feedback tone upon successful scan
  const playScanBeep = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch {
      // Audio autoplay might be blocked, safe to ignore
    }
  };

  // Stop camera stream safely
  const stopCamera = useCallback(async () => {
    if (scannerRef.current && isScanningRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.warn("Camera stop error:", err);
      } finally {
        isScanningRef.current = false;
      }
    }
  }, []);

  // Process decoded QR text and navigate to the Patient Card
  const handleScanSuccess = useCallback((decodedText) => {
    playScanBeep();
    setScanStatus("success");

    // Stop active camera scanner before navigating
    stopCamera();

    setTimeout(() => {
      // 1. If it's a URL (e.g. http://localhost:5173/patient/card?id=...)
      if (
        decodedText.startsWith("http://") ||
        decodedText.startsWith("https://") ||
        decodedText.includes("/patient/card")
      ) {
        try {
          const parsed = new URL(decodedText, window.location.origin);
          navigate(`${parsed.pathname}${parsed.search}`);
          return;
        } catch {
          // If URL parse fails, fallback
        }
      }

      // 2. If it's a JSON payload (e.g. {"patientId":"MV360-...", "type":"MEDIVAULT_PATIENT"})
      try {
        const parsedJson = JSON.parse(decodedText);
        if (parsedJson && parsedJson.patientId) {
          navigate(`/patient/card?id=${encodeURIComponent(parsedJson.patientId)}`);
          return;
        }
      } catch {
        // Not JSON
      }

      // 3. Fallback: treat as plain patient ID
      const cleanedId = decodedText.trim();
      navigate(`/patient/card?id=${encodeURIComponent(cleanedId)}`);
    }, 400);
  }, [navigate, stopCamera]);

  // Start live camera scanner
  const startCamera = useCallback(async (cameraId) => {
    setErrorMessage("");
    setScanStatus("scanning");

    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode("interactive-qr-reader");
      }

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      const cameraParam = cameraId ? { deviceId: { exact: cameraId } } : { facingMode: "environment" };

      await scannerRef.current.start(
        cameraParam,
        config,
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        () => {
          // Frame scan error (expected on non-QR frames, no-op)
        }
      );

      isScanningRef.current = true;
    } catch (err) {
      console.warn("Camera start failed:", err);
      setScanStatus("error");
      setErrorMessage(
        err?.message ||
        "Could not access camera. Please allow camera permissions or upload a QR image below."
      );
      isScanningRef.current = false;
    }
  }, [handleScanSuccess]);

  // Get available video devices
  useEffect(() => {
    if (activeTab === "camera") {
      Html5Qrcode.getCameras()
        .then((devices) => {
          if (devices && devices.length > 0) {
            setCameras(devices);
            setSelectedCameraId(devices[0].id);
            startCamera(devices[0].id);
          } else {
            startCamera();
          }
        })
        .catch(() => {
          startCamera();
        });
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [activeTab, startCamera, stopCamera]);

  // Handle image upload scanning
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage("");
    setScanStatus("scanning");

    try {
      const html5QrCode = new Html5Qrcode("qr-file-detector");
      const decodedText = await html5QrCode.scanFile(file, true);
      html5QrCode.clear();
      handleScanSuccess(decodedText);
    } catch (err) {
      console.error("File QR scan failed:", err);
      setScanStatus("error");
      setErrorMessage(
        "Could not detect a QR code in the uploaded image. Please try a clearer image."
      );
    }
  };

  // Manual lookup
  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualInput.trim()) {
      setErrorMessage("Please enter a Patient ID or QR URL.");
      return;
    }
    handleScanSuccess(manualInput.trim());
  };

  // Quick Demo scan
  const handleDemoScan = () => {
    let patient;
    try {
      patient = JSON.parse(localStorage.getItem("loggedInPatient") || "null");
    } catch {
      patient = null;
    }

    const demoId = patient?.patientId || "MV360-DEMO-2026";
    handleScanSuccess(demoId);
  };

  return (
    <main className="scanner-page">
      <div className="scanner-card">
        {/* Navigation Bar */}
        <div className="scanner-nav">
          <button
            type="button"
            className="scanner-nav-back"
            onClick={() => navigate("/")}
          >
            &#8592; Home
          </button>
          <h2>Doctor QR Scanner</h2>
          <span className="scanner-badge">Verified Portal</span>
        </div>

        <p className="scanner-subheading">
          Scan a MediVault 360 patient QR code to access their verified medical
          records and emergency details.
        </p>

        {/* Tab Switcher */}
        <div className="scanner-tabs">
          <button
            type="button"
            className={`scanner-tab-btn ${activeTab === "camera" ? "active" : ""}`}
            onClick={() => setActiveTab("camera")}
          >
            📷 Live Camera
          </button>
          <button
            type="button"
            className={`scanner-tab-btn ${activeTab === "upload" ? "active" : ""}`}
            onClick={() => setActiveTab("upload")}
          >
            📁 Upload QR Image
          </button>
          <button
            type="button"
            className={`scanner-tab-btn ${activeTab === "manual" ? "active" : ""}`}
            onClick={() => setActiveTab("manual")}
          >
            ⌨️ Manual ID
          </button>
        </div>

        {/* Status banner */}
        {scanStatus === "success" && (
          <div className="scanner-alert alert-success">
            ✓ QR Code Scanned Successfully! Loading patient records...
          </div>
        )}

        {errorMessage && (
          <div className="scanner-alert alert-error">
            {errorMessage}
          </div>
        )}

        {/* Tab 1: Live Camera Scanner */}
        {activeTab === "camera" && (
          <div className="scanner-body">
            <div id="interactive-qr-reader" className="interactive-reader"></div>

            {cameras.length > 1 && (
              <div className="camera-selector-row">
                <label htmlFor="cameraSelect">Select Camera:</label>
                <select
                  id="cameraSelect"
                  value={selectedCameraId}
                  onChange={(e) => {
                    const newId = e.target.value;
                    setSelectedCameraId(newId);
                    stopCamera().then(() => startCamera(newId));
                  }}
                >
                  {cameras.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label || `Camera ${c.id}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <p className="scanner-instruction">
              Center the patient's QR code in the frame above. The code will scan
              automatically.
            </p>
          </div>
        )}

        {/* Tab 2: Upload QR Image */}
        {activeTab === "upload" && (
          <div className="scanner-body">
            <div id="qr-file-detector" style={{ display: "none" }}></div>

            <label className="scanner-dropzone">
              <span className="dropzone-icon">📥</span>
              <strong>Click to upload QR Code image</strong>
              <p>Supports PNG, JPG, JPEG, WEBP or screenshots</p>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                hidden
              />
            </label>

            <p className="scanner-instruction">
              Tip: Upload the QR image you downloaded from the patient page
              to test scanning instantly!
            </p>
          </div>
        )}

        {/* Tab 3: Manual Input */}
        {activeTab === "manual" && (
          <form className="scanner-manual-form" onSubmit={handleManualSubmit}>
            <label htmlFor="manualId">
              Patient ID or Scanned URL
            </label>
            <input
              id="manualId"
              type="text"
              placeholder="e.g. MV360-123456-7890 or paste QR link"
              value={manualInput}
              onChange={(e) => {
                setManualInput(e.target.value);
                setErrorMessage("");
              }}
              required
            />
            <button type="submit" className="scanner-submit-btn">
              Open Patient Health Card
            </button>
          </form>
        )}

        {/* Quick Testing Actions */}
        <div className="scanner-quick-demo">
          <p>Need to test without scanning?</p>
          <button
            type="button"
            className="demo-scan-btn"
            onClick={handleDemoScan}
          >
            ⚡ Test Scan Current Patient
          </button>
        </div>

        <button
          type="button"
          className="scanner-back-btn"
          onClick={() => navigate("/patient/qr")}
        >
          View Patient QR Code
        </button>
      </div>
    </main>
  );
}

export default DoctorQRScanner;
