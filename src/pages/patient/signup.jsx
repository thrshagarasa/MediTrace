import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/medivault-logo.png";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: "",
    terms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.fullName.trim() ||
      !formData.mobile.trim() ||
      !formData.password
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!formData.terms) {
      setError("Please accept the Terms and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            mobile: formData.mobile,
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      sessionStorage.setItem(
        "patientSignup",
        JSON.stringify({
          fullName: formData.fullName.trim(),
          mobile: formData.mobile,
          email: formData.email.trim(),
          patientId: data.patientId,
          demoOTP: data.demoOTP,
        })
      );

      sessionStorage.removeItem("patientVerified");

      navigate("/patient/otp");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signup-page">
      <section className="signup-card">

        <button
          type="button"
          className="signup-back"
          onClick={() => navigate("/")}
        >
          ← Back
        </button>

        <div className="signup-brand">
          <img
            src={logo}
            alt="MediVault 360 Logo"
            className="signup-logo"
          />
        </div>

        <div className="signup-heading">
          <h2>Create Patient Account</h2>
          <p>Enter your details to get started.</p>
        </div>

        <form className="signup-form" onSubmit={handleSubmit}>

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
                required
              />
            </div>
          </div>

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
                required
              />
            </div>
          </div>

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
              />
            </div>
          </div>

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
                required
              />

              <button
                type="button"
                className="signup-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <label className="signup-terms">
            <input
              type="checkbox"
              name="terms"
              checked={formData.terms}
              onChange={handleChange}
            />

            <span>
              I agree to the Terms and Privacy Policy.
            </span>
          </label>

          {error && (
            <p className="signup-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="signup-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account →"}
          </button>

        </form>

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