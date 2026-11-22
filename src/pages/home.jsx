
import { useNavigate } from "react-router-dom";
import logo from "../assets/medivault-logo.png";
import doctorImage from "../assets/medivault-doctor-illustration.png";
import "../App.css";

function Home() {
  const navigate = useNavigate();

  return (
    <main className="mv-home">
      {/* Background decorations */}
      <div className="mv-home-wave mv-home-wave-top"></div>
      <div className="mv-home-wave mv-home-wave-bottom"></div>

      <span className="mv-home-plus mv-plus-one">+</span>
      <span className="mv-home-plus mv-plus-two">+</span>
      <span className="mv-home-plus mv-plus-three">+</span>

      <div className="mv-home-hex mv-hex-one"></div>
      <div className="mv-home-hex mv-hex-two"></div>
      <div className="mv-home-hex mv-hex-three"></div>

      {/* Main Card */}
      <section className="mv-home-card">

        {/* Logo */}
        <div className="mv-home-logo-wrap">
          <img
            src={logo}
            alt="MediVault 360"
            className="mv-logo"
          />
        </div>

        {/* Doctor Illustration */}
        <div className="mv-doctor-image">
          <img
            src={doctorImage}
            alt="Doctor managing digital medical records"
          />
        </div>

        {/* Heading */}
        <h1 className="mv-home-heading">
          Digital Health Record
        </h1>

        <p className="mv-home-subtitle">
          Secure, consent-driven medical records and
          emergency QR health passports.
        </p>

        {/* Portal Buttons */}
        <div className="mv-home-portals">

          {/* Patient Portal */}
          <button
            type="button"
            className="mv-home-portal-btn mv-home-patient-btn"
            onClick={() => navigate("/patient/signup")}
          >
            <svg
              className="mv-home-btn-icon"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="18" cy="13" r="7" />
              <path d="M4 40c0-8 6-13 14-13s14 5 14 13v1H4z" />
              <path d="M33 10c5 1 8 5 8 10 0 4-2 7-5 8" />
              <path d="M36 32c4 2 6 5 6 9" />
            </svg>

            <span>Patient Portal</span>

            <svg
              className="mv-home-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12h15M13 5l7 7-7 7" />
            </svg>
          </button>

          {/* Doctor Portal */}
          <button
            type="button"
            className="mv-home-portal-btn mv-home-doctor-btn"
            onClick={() => navigate("/doctor/scanner")}
          >
            <svg
              className="mv-home-btn-icon"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 7v10a10 10 0 0 0 20 0V7" />
              <path d="M12 7a5 5 0 1 0-5 5" />
              <path d="M32 7a5 5 0 1 1 5 5" />
              <path d="M22 27v4a9 9 0 0 0 18 0v-3" />
              <circle cx="40" cy="24" r="4" />
            </svg>

            <span>Doctor Portal</span>

            <svg
              className="mv-home-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12h15M13 5l7 7-7 7" />
            </svg>
          </button>

        </div>
      </section>
    </main>
  );
}

export default Home;
