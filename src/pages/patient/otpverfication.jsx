
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

  setError("");

  sessionStorage.setItem("patientVerified", "true");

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
          &#8592;
        </button>

        {/* Verification Icon */}
        <div className="verification-logo">
          <div className="verification-icon">
            <svg
              viewBox="0 0 24 24"
              width="34"
              height="34"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="5" width="18" height="14" rx="1" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h2>Verify Your Account</h2>

        <p className="verification-description">
          Enter the 6-digit verification code to continue.
        </p>

        {/* OTP Form */}
        <form
          className="verification-form"
          onSubmit={handleVerify}
        >
          <label className="verification-otp-label">
            Enter OTP
          </label>

          {/* Six Separate OTP Boxes */}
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

          {/* Error */}
          {error && (
            <p className="verification-error">
              {error}
            </p>
          )}

          {/* Demo Message */}
          {message && (
            <p className="verification-message">
              {message}
            </p>
          )}

          {/* Verify Button */}
          <button
            type="submit"
            className="verification-submit"
          >
            Verify Account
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
