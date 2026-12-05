
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../../App.css";

function DoctorDashboard() {
  const navigate = useNavigate();

  const doctor = JSON.parse(
    localStorage.getItem("loggedInDoctor") || "null"
  );

  const [showLogout, setShowLogout] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("doctorToken");
    localStorage.removeItem("loggedInDoctor");
    navigate("/doctor/login");
  };

  return (
    <main className="doctor-dashboard-page">

      <section className="doctor-dashboard-container">

        {/* Header */}
        <header className="doctor-dashboard-header">
          <div>
            <h1>MediVault <span>360</span></h1>
            <p>Healthcare Provider Portal</p>
          </div>

          <button
            className="doctor-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </header>

        {/* Welcome Section */}
        <section className="doctor-welcome-card">
          <div>
            <span>DOCTOR DASHBOARD</span>

            <h2>
              Welcome, {doctor?.fullName || "Doctor"}!
            </h2>

            <p>
              Manage patient records securely with
              consent-based medical access.
            </p>
          </div>

          <div className="doctor-welcome-icon">
            ✚
          </div>
        </section>

        {/* Doctor Information */}
        <section className="doctor-information-card">
          <h3>Doctor Information</h3>

          <div className="doctor-info-grid">
            <div>
              <span>Doctor Name</span>
              <strong>{doctor?.fullName || "Not available"}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{doctor?.email || "Not available"}</strong>
            </div>

            <div>
              <span>Hospital</span>
              <strong>{doctor?.hospital || "Not available"}</strong>
            </div>
          </div>
        </section>

        {/* Dashboard Actions */}
        <section className="doctor-dashboard-actions">

          <h3>Quick Actions</h3>

          <div className="doctor-action-grid">

            {/* Scan QR */}
            <button
              className="doctor-action-card"
              onClick={() => navigate("/doctor/scanner")}
            >
              <div className="doctor-action-icon">▦</div>

              <h3>Scan Patient QR</h3>

              <p>
                Scan a patient's secure QR code to
                initiate an access request.
              </p>

              <span>Open Scanner →</span>
            </button>

            {/* Access Requests */}
            <button
              className="doctor-action-card"
              onClick={() => navigate("/doctor/accessrequest")}
            >
              <div className="doctor-action-icon">📋</div>

              <h3>Access Requests</h3>

              <p>
                View the status of your patient
                medical record access requests.
              </p>

              <span>View Requests →</span>
            </button>

            {/* Medical History */}
            <button
              className="doctor-action-card"
              onClick={() => navigate("/doctor/medicalhistory")}
            >
              <div className="doctor-action-icon">📁</div>

              <h3>Medical History</h3>

              <p>
                View medical records for patients
                who have granted access.
              </p>

              <span>View Records →</span>
            </button>

          </div>
        </section>

        {/* Security Notice */}
        <section className="doctor-dashboard-security">
          <span>🔒</span>

          <p>
            Patient medical records are confidential.
            Access is permitted only after patient approval
            and remains subject to the authorized time limit.
          </p>
        </section>

      </section>

    </main>
  );
}

export default DoctorDashboard;
