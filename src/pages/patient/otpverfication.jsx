import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/medivault-logo.png";
import "../../App.css";

function OTPVerification() {
  const navigate = useNavigate();

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;

    setOtp(updatedOtp);
    setError("");

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (e) => {
    const pastedValue = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    e.preventDefault();

    const updatedOtp = [
      ...pastedValue.split(""),
      ...Array(6 - pastedValue.length).fill(""),
    ];

    setOtp(updatedOtp);
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    const signupData = JSON.parse(
      sessionStorage.getItem("patientSignup") || "null"
    );

    if (!signupData) {
      setError("Signup details not found. Please register again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mobile: signupData.mobile,
            otp: enteredOtp,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      // Save JWT token
      localStorage.setItem("patientToken", data.token);

      const loggedInPatient = {
        patientId: signupData.patientId,
        fullName: signupData.fullName,
        mobile: signupData.mobile,
        email: signupData.email,
      };

      localStorage.setItem(
        "loggedInPatient",
        JSON.stringify(loggedInPatient)
      );

      sessionStorage.setItem("patientVerified", "true");

      // Remove temporary signup information
      sessionStorage.removeItem("patientSignup");

      navigate("/patient/healthprofile");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="verification-page">
      <section className="verification-card">

        <button
          type="button"
          className="verification-back"
          onClick={() => navigate("/patient/signup")}
        >
          ← Back
        </button>

        <div className="verification-logo">
          <img
            src={logo}
            alt="MediVault 360 Logo"
            className="verification-brand-logo"
          />
        </div>

        <div className="verification-heading">
          <div className="verification-icon">
            <span>✉</span>
          </div>

          <h2>Verify Your Account</h2>

          <p>
            Enter the 6-digit verification code to continue.
          </p>
        </div>

        <form
          className="verification-form"
          onSubmit={handleVerify}
        >
          <label className="verification-otp-label">
            Enter OTP
          </label>

          <div className="otp-boxes" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) =>
                  handleChange(e.target.value, index)
                }
                onKeyDown={(e) =>
                  handleKeyDown(e, index)
                }
              />
            ))}
          </div>

          {error && (
            <p className="verification-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="verification-message">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="verification-submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify Account →"}
          </button>
        </form>

        <div className="verification-resend">
          <span>Demo OTP: 123456</span>
        </div>

      </section>
    </main>
  );
}

export default OTPVerification;