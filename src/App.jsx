
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Signup from "./pages/patient/signup";
import OTPVerification from "./pages/patient/otpverfication";
import HealthProfile from "./pages/patient/healthprofile";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Screen 1 - App Home */}
        <Route path="/" element={<Home />} />

        {/* Screen 2 - Patient Signup */}
        <Route
          path="/patient/signup"
          element={<Signup />}
        />

        {/* Patient Login */}
        <Route
          path="/patient/login"
          element={<h2>Patient Sign In</h2>}
        />

        {/* Screen 3 - OTP Verification */}
        <Route
          path="/patient/otp"
          element={<OTPVerification />}
        />

        <Route
  path="/patient/healthprofile"
  element={<HealthProfile />}
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
