import { useNavigate } from "react-router-dom";
import logo from "../assets/medivault-logo.png";
import doctorImage from "../assets/medivault-doctor-illustration.png";
import "../App.css";

function Home() {
  const navigate = useNavigate();

  return (
    <main className="mv-home">
      <section className="mv-home-card">
        {/* MediVault Logo - Includes Website Name */}
        <img
          src={logo}
          alt="MediVault 360 Logo"
          className="mv-logo"
        />

        {/* Doctor Illustration */}
        <div className="mv-doctor-image">
          <img
            src={doctorImage}
            alt="Doctor with digital medical records"
          />
        </div>

        {/* Heading */}
        <h2>Digital Health Record</h2>
        <p className="mv-home-subtitle">
          Secure, consent-driven medical records and emergency QR health passports.
        </p>

        {/* Patient Actions */}
        <div className="mv-button-group">
          <button
            type="button"
            className="mv-create-btn"
            onClick={() => navigate("/patient/signup")}
          >
            Create Patient Account
          </button>

          <button
            type="button"
            className="mv-signin-btn"
            onClick={() => navigate("/patient/login")}
          >
            Patient Sign In
          </button>
        </div>

        <div className="mv-divider">
          <span>OR HEALTHCARE PROVIDERS</span>
        </div>

        {/* Doctor & Scanner Actions */}
        <div className="mv-button-group">
          <button
            type="button"
            className="mv-doctor-btn"
            onClick={() => navigate("/doctor/scanner")}
          >
            👨‍⚕️ Doctor Portal & QR Scanner
          </button>

          <button
            type="button"
            className="mv-qr-btn"
            onClick={() => navigate("/patient/qr")}
          >
            🔲 View My QR Code
          </button>
        </div>
      </section>
    </main>
  );
}

export default Home;
