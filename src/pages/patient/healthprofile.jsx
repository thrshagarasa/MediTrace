
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/medivault-logo.png";
import "../../App.css";

function HealthProfile() {
  const navigate = useNavigate();

  // Get registered patient details
  const loggedInPatient = JSON.parse(
    localStorage.getItem("loggedInPatient") || "{}"
  );

  // Get previously saved profile, if available
  const savedProfile = JSON.parse(
    localStorage.getItem("patientHealthProfile") || "{}"
  );

  const [formData, setFormData] = useState({
  fullName: loggedInPatient.fullName || "",
  dateOfBirth: "",
  gender: "",
  bloodGroup: "",
  hasAllergies: "",
  allergies: "",
  emergencyContact: "",
});

  const [photo, setPhoto] = useState(
    sessionStorage.getItem("patientPhoto") || ""
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // Handle allergy selection
  const handleAllergyChange = (value) => {
    setFormData((previous) => ({
      ...previous,
      hasAllergies: value,
      allergies: value === "Yes" ? previous.allergies : "",
    }));

    setError("");
  };

  // Upload patient photo
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Please select an image smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result);
      setError("");
    };

    reader.onerror = () => {
      setError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
  };

  // Remove patient photo
  const removePhoto = () => {
    setPhoto("");
    sessionStorage.removeItem("patientPhoto");
    localStorage.removeItem("patientPhoto");

    const photoInput = document.getElementById("patientPhoto");

    if (photoInput) {
      photoInput.value = "";
    }
  };

  // Save profile to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!formData.dateOfBirth) {
      setError("Please select your date of birth.");
      return;
    }

    if (new Date(formData.dateOfBirth) >= new Date()) {
      setError("Please select a valid date of birth.");
      return;
    }

    if (!formData.gender || !formData.bloodGroup) {
      setError("Please complete all required fields.");
      return;
    }

    if (!formData.hasAllergies) {
      setError("Please specify whether you have any known allergies.");
      return;
    }

    if (
      formData.hasAllergies === "Yes" &&
      !formData.allergies.trim()
    ) {
      setError("Please describe your allergies.");
      return;
    }

    if (
      formData.emergencyContact &&
      !/^[6-9]\d{9}$/.test(formData.emergencyContact)
    ) {
      setError("Please enter a valid 10-digit emergency contact.");
      return;
    }

    const token = localStorage.getItem("patientToken");

    if (!token) {
      setError("Login session not found. Please log in again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/profile",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            dob: formData.dateOfBirth,
            gender: formData.gender,
            bloodGroup: formData.bloodGroup,
            hasAllergies: formData.hasAllergies,
            allergies: formData.allergies,
            emergencyContact: formData.emergencyContact,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save health profile.");
      }

      // Save profile locally
      localStorage.setItem(
        "patientHealthProfile",
        JSON.stringify(formData)
      );

      // Update logged-in patient name
      const currentPatient = JSON.parse(
        localStorage.getItem("loggedInPatient") || "{}"
      );

      currentPatient.fullName = formData.fullName;

      localStorage.setItem(
        "loggedInPatient",
        JSON.stringify(currentPatient)
      );

      // Save patient photo locally
      if (photo) {
        sessionStorage.setItem("patientPhoto", photo);

        try {
          localStorage.setItem("patientPhoto", photo);
        } catch {
          // Keep photo in session storage.
        }
      }

      navigate("/patient/uploadrecords");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="health-profile-page">
      <section className="health-profile-card">

        {/* Back Button */}
        <button
          type="button"
          className="health-profile-back"
          onClick={() => navigate("/patient/otp")}
        >
          ← Back
        </button>

        {/* Logo */}
        <div className="health-brand">
          <img
            src={logo}
            alt="MediVault 360 Logo"
            className="health-brand-logo"
          />
        </div>

        {/* Heading */}
        <div className="health-profile-heading">
          <p className="health-profile-tag">
            PATIENT INFORMATION
          </p>

          <h2>Complete Your Profile</h2>

          <p>
            Add your personal and basic health information.
          </p>
        </div>

        {/* Patient Photo */}
        <div className="patient-photo-section">

          <div className="patient-photo-preview">
            {photo ? (
              <img src={photo} alt="Patient profile" />
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="42"
                height="42"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
            )}
          </div>

          <div className="patient-photo-actions">
            <label
              htmlFor="patientPhoto"
              className="patient-photo-upload"
            >
              <span>+</span> Upload Patient Photo
            </label>

            <input
              id="patientPhoto"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoUpload}
              hidden
            />

            {photo && (
              <button
                type="button"
                className="patient-photo-remove"
                onClick={removePhoto}
              >
                Remove Photo
              </button>
            )}

            <p>JPG, PNG or WEBP · Maximum 5 MB</p>
          </div>
        </div>

        {/* Health Profile Form */}
        <form
          className="health-profile-form"
          onSubmit={handleSubmit}
        >

          {/* Full Name - Automatically Filled */}
          <div className="health-form-group">
            <label htmlFor="fullName">
              Full Name <span>*</span>
            </label>

            <input
              id="fullName"
              type="text"
              name="fullName"
              value={formData.fullName}
              readOnly
              required
            />
          </div>

          {/* Date of Birth */}
          <div className="health-form-group">
            <label htmlFor="dateOfBirth">
              Date of Birth <span>*</span>
            </label>

            <input
              id="dateOfBirth"
              type="date"
              name="dateOfBirth"
              max={new Date().toISOString().split("T")[0]}
              value={formData.dateOfBirth}
              onChange={handleChange}
              required
            />
          </div>

          {/* Gender */}
          <div className="health-form-group">
            <label htmlFor="gender">
              Gender <span>*</span>
            </label>

            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select Gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">
                Prefer not to say
              </option>
            </select>
          </div>

          {/* Blood Group */}
          <div className="health-form-group">
            <label htmlFor="bloodGroup">
              Blood Group <span>*</span>
            </label>

            <select
              id="bloodGroup"
              name="bloodGroup"
              value={formData.bloodGroup}
              onChange={handleChange}
              required
            >
              <option value="">Select Blood Group</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="Unknown">Unknown</option>
            </select>
          </div>

          {/* Allergies */}
          <div className="health-form-group allergy-question">
            <label>
              Do you have any known allergies? <span>*</span>
            </label>

            <div className="allergy-options">

              <label className="allergy-option">
                <input
                  type="radio"
                  name="hasAllergies"
                  value="Yes"
                  checked={formData.hasAllergies === "Yes"}
                  onChange={() => handleAllergyChange("Yes")}
                />
                <span>Yes</span>
              </label>

              <label className="allergy-option">
                <input
                  type="radio"
                  name="hasAllergies"
                  value="No"
                  checked={formData.hasAllergies === "No"}
                  onChange={() => handleAllergyChange("No")}
                />
                <span>No</span>
              </label>

            </div>
          </div>

          {/* Allergy Description */}
          {formData.hasAllergies === "Yes" && (
            <div className="health-form-group allergy-description">
              <label htmlFor="allergies">
                Please describe your allergies <span>*</span>
              </label>

              <textarea
                id="allergies"
                name="allergies"
                placeholder="Mention medicine, food or other allergies..."
                rows={4}
                value={formData.allergies}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {/* Emergency Contact */}
          <div className="health-form-group">
            <label htmlFor="emergencyContact">
              Emergency Contact Number
              <span className="optional-label"> (Optional)</span>
            </label>

            <input
              id="emergencyContact"
              type="tel"
              name="emergencyContact"
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              inputMode="numeric"
              value={formData.emergencyContact}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");

                setFormData((previous) => ({
                  ...previous,
                  emergencyContact: value,
                }));

                setError("");
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <p className="health-profile-error" role="alert">
              {error}
            </p>
          )}

          {/* Save Button */}
          <button
            type="submit"
            className="health-profile-submit"
            disabled={loading}
          >
            {loading ? "Saving Profile..." : "Save & Continue →"}
          </button>

        </form>
      </section>
    </main>
  );
}

export default HealthProfile;
