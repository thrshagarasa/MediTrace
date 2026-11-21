
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../App.css";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");

  // Fill sample patient details
  const handleDemoDetails = () => {
    setFormData({
      fullName: "patient",
      mobile: "9876543210",
      email: "patient.demo@example.com",
      password: "patient@123",
    });

    setAgree(true);
    setError("");
  };

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  // Handle signup submission
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!/^[a-zA-Z\s]{2,}$/.test(formData.fullName.trim())) {
      setError("Please enter a valid full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (
      formData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!agree) {
      setError("Please accept the Terms and Privacy Policy.");
      return;
    }

    sessionStorage.setItem(
      "patientSignup",
      JSON.stringify(formData)
    );

    setError("");
    navigate("/patient/otp");
  };

  return (
    <main className="signup-page">
      <section className="signup-card">

        <button
          type="button"
          className="signup-back"
          onClick={() => navigate("/")}
          aria-label="Go back"
        >
          &#8592;
        </button>

        <h2>Create Account</h2>

        <form onSubmit={handleSubmit}>
          <div className="signup-input">
            <span>♙</span>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name *"
              value={formData.fullName}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="signup-input">
            <span>☎</span>
            <input
              type="tel"
              name="mobile"
              placeholder="Mobile Number *"
              value={formData.mobile}
              onChange={handleChange}
              maxLength={10}
              inputMode="numeric"
              autoComplete="tel-national"
              required
            />
          </div>

          <div className="signup-input">
            <span>✉</span>
            <input
              type="email"
              name="email"
              placeholder="Email (Optional)"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className="signup-input">
            <span>♙</span>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password *"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <label className="signup-terms">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
            />
            <span>
              I agree to the Terms and Privacy Policy
              <span className="required-star"> *</span>
            </span>
          </label>

          {error && (
            <p className="signup-error">{error}</p>
          )}

          <button
            type="submit"
            className="signup-submit"
          >
            Sign Up
          </button>
        </form>

        <button
          type="button"
          className="demo-note"
          onClick={handleDemoDetails}
        >
          Fill Demo Details
        </button>

      </section>
    </main>
  );
}

export default Signup;
