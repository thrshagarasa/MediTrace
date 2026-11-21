import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Home Page
import Home from "./pages/home";

// Patient Pages
import Signup from "./pages/patient/signup";
import PatientLogin from "./pages/patient/login";
import OTPVerification from "./pages/patient/otpverfication";
import HealthProfile from "./pages/patient/healthprofile";
import UploadRecords from "./pages/patient/uploadrecords";
import PatientQR from "./pages/patient/patientQR";
import PatientCard from "./pages/patient/patientCard";

// Doctor Pages
import DoctorQRScanner from "./pages/doctor/QRscanner";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Screen 1 - App Home */}
        <Route path="/" element={<Home />} />

        {/* Screen 2 - Patient Signup */}
        <Route path="/patient/signup" element={<Signup />} />

        {/* Patient Login */}
        <Route path="/patient/login" element={<PatientLogin />} />

        {/* Screen 3 - OTP Verification */}
        <Route path="/patient/otp" element={<OTPVerification />} />

        {/* Screen 4 - Patient Health Profile */}
        <Route path="/patient/healthprofile" element={<HealthProfile />} />

        {/* Screen 5 - Add Medical Records */}
        <Route path="/patient/uploadrecords" element={<UploadRecords />} />

        {/* Screen 6 - Patient QR Code */}
        <Route path="/patient/qr" element={<PatientQR />} />

        {/* Screen 7 - Scanned Patient Medical Card (opened when QR is scanned) */}
        <Route path="/patient/card" element={<PatientCard />} />
        <Route path="/patient/view/:patientId" element={<PatientCard />} />

        {/* Doctor QR Scanner */}
        <Route path="/doctor/scanner" element={<DoctorQRScanner />} />
        <Route path="/doctor/scan" element={<DoctorQRScanner />} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
