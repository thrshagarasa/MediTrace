
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/medivault-logo.png";

function Signup() {
  const navigate = useNavigate();

  // Sample patient details for testing
  const [formData, setFormData] = useState({
    fullName: "Arun Kumar",
    mobile: "9876543210",
    email: "arun@example.com",
    password: "Demo@123",
    terms: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  // Handle signup submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Required field validation
    if (
      !formData.fullName.trim() ||
      !formData.mobile.trim() ||
      !formData.password
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    // Mobile number validation
    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    // Password validation
    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    // Terms validation
    if (!formData.terms) {
      setError("Please accept the Terms and Privacy Policy.");
      return;
    }

    // Save patient details for OTP verification
    const signupData = {
      fullName: formData.fullName.trim(),
      mobile: formData.mobile,
      email: formData.email.trim(),
    };

    sessionStorage.setItem(
      "patientSignup",
      JSON.stringify(signupData)
    );

    // Clear previous verification status
    sessionStorage.removeItem("patientVerified");

    // Navigate to OTP verification
    navigate("/patient/otp");
  };

  return (
    <main className="signup-page">
      <section className="signup-card">

        {/* Back Button */}
        <button
          type="button"
          className="signup-back"
          onClick={() => navigate("/")}
        >
          ← Back
        </button>

        {/* MediVault Logo */}
        <div className="signup-brand">
          <img
            src={logo}
            alt="MediVault 360 Logo"
            className="signup-logo"
          />
        </div>

        {/* Heading */}
        <div className="signup-heading">
          <h2>Create Patient Account</h2>
          <p>Enter your details to get started.</p>
        </div>

        <form
          className="signup-form"
          onSubmit={handleSubmit}
        >

          {/* Full Name */}
          <div className="signup-field">
            <label htmlFor="fullName">
              Full Name <span>*</span>
            </label>

            <div className="signup-input-wrap">
              <span className="signup-icon">♙</span>

              <input
                id="fullName"
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>
          </div>

          {/* Mobile Number */}
          <div className="signup-field">
            <label htmlFor="mobile">
              Mobile Number <span>*</span>
            </label>

            <div className="signup-input-wrap">
              <span className="signup-icon">☎</span>

              <input
                id="mobile"
                type="tel"
                name="mobile"
                placeholder="Enter 10-digit mobile number"
                value={formData.mobile}
                onChange={handleChange}
                maxLength={10}
                autoComplete="tel"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="signup-field">
            <label htmlFor="email">
              Email Address (Optional)
            </label>

            <div className="signup-input-wrap">
              <span className="signup-icon">✉</span>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div className="signup-field">
            <label htmlFor="password">
              Password <span>*</span>
            </label>

            <div className="signup-input-wrap">
              <span className="signup-icon">♙</span>

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="signup-show-password"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Terms and Conditions */}
          <label className="signup-terms">
            <input
              type="checkbox"
              name="terms"
              checked={formData.terms}
              onChange={handleChange}
            />

            <span>
              I agree to the{" "}
              <a href="#terms">Terms</a> and{" "}
              <a href="#privacy">Privacy Policy</a>.
            </span>
          </label>

          {/* Error Message */}
          {error && (
            <p className="signup-error" role="alert">
              {error}
            </p>
          )}

          {/* Create Account */}
          <button
            type="submit"
            className="signup-submit"
          >
            Create Account <span>→</span>
          </button>

        </form>

        {/* Sign In */}
        <div className="signup-footer">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/patient/login")}
          >
            Sign In
          </button>
        </div>

      </section>
    </main>
  );
}

export default Signup;
