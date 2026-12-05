
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../App.css";

function DoctorLogin() {
  const navigate = useNavigate();

  const [medicalId, setMedicalId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/doctor/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            medicalId,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("doctorToken", data.token);

      localStorage.setItem(
        "loggedInDoctor",
        JSON.stringify(data.doctor)
      );

      navigate("/doctor/dashboard");

    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="doctor-login-page">

      <section className="doctor-login-card">

        <h1>MediVault 360</h1>

        <p>Healthcare Provider Portal</p>

        <h2>Doctor Login</h2>

        <form onSubmit={handleLogin}>

          <label htmlFor="medicalId">
            Medical Registration ID
          </label>

          <input
            id="medicalId"
            type="text"
            placeholder="Enter your Medical ID"
            value={medicalId}
            onChange={(e) => setMedicalId(e.target.value)}
            required
          />

          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="doctor-scanner-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <button
          type="button"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>

      </section>

    </main>
  );
}

export default DoctorLogin;
