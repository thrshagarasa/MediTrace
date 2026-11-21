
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

        {/* Create Account */}
        <button
          className="mv-create-btn"
          onClick={() => navigate("/patient/signup")}
        >
          Create Account
        </button>

        {/* Sign In */}
        <button
          className="mv-signin-btn"
          onClick={() => navigate("/patient/login")}
        >
          Sign In
        </button>

      </section>
    </main>
  );
}

export default Home;
