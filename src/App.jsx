import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Home
import Home from "./pages/home";

// Patient Pages
import Signup from "./pages/patient/signup";
import PatientLogin from "./pages/patient/login";
import OTPVerification from "./pages/patient/otpverfication";
import HealthProfile from "./pages/patient/healthprofile";
import UploadRecords from "./pages/patient/uploadrecords";
import PatientQR from "./pages/patient/patientQR";
import PatientCard from "./pages/patient/patientCard";
import AccessRequests from "./pages/patient/accessrequests";

// Doctor Pages
import DoctorLogin from "./pages/doctor/login";
import DoctorQRScanner from "./pages/doctor/QRscanner";
import DoctorDashboard from "./pages/doctor/dashboard";


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Patient Routes */}
        <Route path="/patient/signup" element={<Signup />} />

        <Route path="/patient/login" element={<PatientLogin />} />

        <Route
          path="/patient/verify-otp"
          element={<OTPVerification />}
        />

        <Route
          path="/patient/healthprofile"
          element={<HealthProfile />}
        />

        <Route
          path="/patient/uploadrecords"
          element={<UploadRecords />}
        />

        <Route
          path="/patient/qr"
          element={<PatientQR />}
        />

        <Route
          path="/patient/card"
          element={<PatientCard />}
        />

        {/* Patient Access Approval */}
        <Route
          path="/patient/access-requests"
          element={<AccessRequests />}
        />

        {/* Doctor Routes */}
        <Route
          path="/doctor/login"
          element={<DoctorLogin />}
        />

        <Route
          path="/doctor/dashboard"
          element={<DoctorDashboard />}
        />

        <Route
          path="/doctor/scanner"
          element={<DoctorQRScanner />}
        />

        <Route
          path="/doctor/scan"
          element={<DoctorQRScanner />}
        />

        {/* Default Route */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;