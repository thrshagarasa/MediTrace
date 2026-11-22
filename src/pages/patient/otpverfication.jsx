
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/medivault-logo.png";
import "../../App.css";

function OTPVerification() {
  const navigate = useNavigate();

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;

    setOtp(updatedOtp);
    setError("");
    setMessage("");

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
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
    setError("");
    setMessage("");

    const nextIndex = Math.min(pastedValue.length, 5);
    document.getElementById(`otp-${nextIndex}`)?.focus();
  };

  const handleVerify = (e) => {
    e.preventDefault();

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    if (enteredOtp !== "123456") {
      setError("Invalid OTP. Please enter the correct OTP.");
      return;
    }

    const signupData = JSON.parse(
      sessionStorage.getItem("patientSignup") || "null"
    );

    if (!signupData) {
      setError("Signup details not found. Please register again.");
      return;
    }

    const patientId = `MV360-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const loggedInPatient = {
      patientId,
      fullName: signupData.fullName,
      mobile: signupData.mobile,
      email: signupData.email,
    };

    localStorage.setItem(
      "loggedInPatient",
      JSON.stringify(loggedInPatient)
    );

    sessionStorage.setItem("patientVerified", "true");

    setError("");
    navigate("/patient/healthprofile");
  };

  const handleResend = () => {
    setOtp(["", "", "", "", "", ""]);
    setError("");
    setMessage("Demo mode: No actual OTP has been sent.");

    document.getElementById("otp-0")?.focus();
  };

  return (
    <main className="verification-page">
      <section className="verification-card">

        {/* Back Button */}
        <button
          type="button"
          className="verification-back"
          onClick={() => navigate("/patient/signup")}
          aria-label="Go back to signup"
        >
          ← Back
        </button>

        {/* MediVault Logo */}
        <div className="verification-logo">
          <img
            src={logo}
            alt="MediVault 360 Logo"
            className="verification-brand-logo"
          />
        </div>

        {/* Heading */}
        <div className="verification-heading">
          <div className="verification-icon">
            <span>✉</span>
          </div>

          <h2>Verify Your Account</h2>

          <p>
            Enter the 6-digit verification code to continue.
          </p>
        </div>

        {/* OTP Form */}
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
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                onChange={(e) =>
                  handleChange(e.target.value, index)
                }
                onKeyDown={(e) =>
                  handleKeyDown(e, index)
                }
                aria-label={`OTP digit ${index + 1}`}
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
          >
            Verify Account <span>→</span>
          </button>
        </form>

        {/* Resend OTP */}
        <div className="verification-resend">
          <span>Didn't receive the code?</span>

          <button
            type="button"
            onClick={handleResend}
          >
            Resend OTP
          </button>
        </div>

      

      </section>
    </main>
  );
}

export default OTPVerification;
