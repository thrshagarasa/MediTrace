import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../App.css";

function PatientLogin() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleDemoFill = () => {
    setIdentifier("9876543210");
    setPassword("patient@123");
    setError("");
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (!identifier.trim()) {
      setError("Please enter your registered mobile number or email.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    // Try finding existing patient or construct one from saved data or default demo
    let existingPatient;
    try {
      existingPatient = JSON.parse(localStorage.getItem("loggedInPatient") || "null");
    } catch {
      existingPatient = null;
    }

    let existingSignup;
    try {
      existingSignup = JSON.parse(
        sessionStorage.getItem("patientSignup") ||
        localStorage.getItem("patientSignup") ||
        "null"
      );
    } catch {
      existingSignup = null;
    }

    const patientId = existingPatient?.patientId || `MV360-${Date.now().toString().slice(-6)}-9021`;
    const fullName = existingPatient?.fullName || existingSignup?.fullName || "Ananya Sharma";
    const mobile = identifier.includes("@") ? (existingPatient?.mobile || "9876543210") : identifier;
    const email = identifier.includes("@") ? identifier : (existingPatient?.email || "patient.demo@example.com");

    const loggedInPatient = {
      patientId,
      fullName,
      mobile,
      email,
    };

    localStorage.setItem("loggedInPatient", JSON.stringify(loggedInPatient));
    sessionStorage.setItem("patientVerified", "true");

    // Also ensure health profile exists with default realistic medical info if not already saved
    if (!localStorage.getItem("patientHealthProfile")) {
      const defaultProfile = {
        fullName,
        dateOfBirth: "2002-05-14",
        gender: "Female",
        bloodGroup: "O+",
        hasAllergies: "Yes",
        allergies: "Penicillin - skin rash",
        emergencyContact: "9876543210",
      };
      localStorage.setItem("patientHealthProfile", JSON.stringify(defaultProfile));
      sessionStorage.setItem("patientHealthProfile", JSON.stringify(defaultProfile));
    }

    navigate("/patient/qr");
  };

  return (
    <main className="signup-page">
      <section className="signup-card">
        <button
          type="button"
          className="signup-back"
          onClick={() => navigate("/")}
          aria-label="Go to home"
        >
          &#8592;
        </button>

        <div className="login-header">
          <h2>Patient Sign In</h2>
          <p className="login-subtitle">
            Access your MediVault 360 health passport & QR code
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="signup-input">
            <span>☎</span>
            <input
              type="text"
              placeholder="Mobile Number or Email"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setError("");
              }}
              required
            />
          </div>

          <div className="signup-input">
            <span>🔒</span>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && <p className="signup-error">{error}</p>}

          <button type="submit" className="signup-submit">
            Sign In
          </button>
        </form>

        <button
          type="button"
          className="demo-note"
          onClick={handleDemoFill}
        >
          Fill Demo Credentials
        </button>

        <div className="login-switch-links">
          <p>
            Don't have an account?{" "}
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => navigate("/patient/signup")}
            >
              Create Account
            </button>
          </p>
          <p style={{ marginTop: "10px" }}>
            Are you a doctor?{" "}
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => navigate("/doctor/scanner")}
            >
              Scan Patient QR Code
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}

export default PatientLogin;
