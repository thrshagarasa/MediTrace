
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../App.css";

function HealthProfile() {
  const navigate = useNavigate();

  const savedSignup = JSON.parse(
    sessionStorage.getItem("patientSignup") || "{}"
  );

  
const [formData, setFormData] = useState({
  fullName: savedSignup.fullName || "Ananya Sharma",
  dateOfBirth: "2002-05-14",
  gender: "Female",
  bloodGroup: "O+",
  hasAllergies: "Yes",
  allergies: "Penicillin - skin rash",
  emergencyContact: "9876543210",
});


  const [photo, setPhoto] = useState(
    sessionStorage.getItem("patientPhoto") || ""
  );

  const [error, setError] = useState("");

  // Handle form input changes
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

  // Handle patient photo upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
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

    const photoInput = document.getElementById("patientPhoto");

    if (photoInput) {
      photoInput.value = "";
    }
  };

  // Submit patient profile
  const handleSubmit = (e) => {
    e.preventDefault();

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

    if (!formData.gender) {
      setError("Please select your gender.");
      return;
    }

    if (!formData.bloodGroup) {
      setError("Please select your blood group.");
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
      setError("Please describe your known allergies.");
      return;
    }

    if (
      formData.emergencyContact &&
      !/^[6-9]\d{9}$/.test(formData.emergencyContact)
    ) {
      setError("Please enter a valid 10-digit emergency contact.");
      return;
    }

    try {
      sessionStorage.setItem(
        "patientHealthProfile",
        JSON.stringify(formData)
      );

      if (photo) {
        sessionStorage.setItem("patientPhoto", photo);
      } else {
        sessionStorage.removeItem("patientPhoto");
      }

      setError("");
      navigate("/patient/uploadrecords");
    } catch {
      setError(
        "Unable to save the photo. Please choose a smaller image."
      );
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
          aria-label="Go back"
        >
          &#8592;
        </button>

        {/* MediVault 360 Branding */}
        <div className="health-brand">
          <div className="health-brand-icon">
            <svg
              viewBox="0 0 48 48"
              width="38"
              height="38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="4"
                y="4"
                width="40"
                height="40"
                rx="12"
                fill="#2168C9"
              />
              <path
                d="M24 12V36M12 24H36"
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M12 34L18 28L23 32L34 20"
                stroke="#BFE1FF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="health-brand-text">
            <h1>
              MediVault <span>360</span>
            </h1>
            <p>YOUR HEALTH. YOUR RECORDS.</p>
          </div>
        </div>

        {/* Page Heading */}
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
              <img
                src={photo}
                alt="Patient profile"
              />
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
              accept="image/*"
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

          {/* Full Name */}
          <div className="health-form-group">
            <label htmlFor="fullName">
              Full Name <span>*</span>
            </label>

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

          {/* Allergy Question */}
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

          {/* Allergy Description - Only when Yes */}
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
            <p
              className="health-profile-error"
              role="alert"
            >
              {error}
            </p>
          )}

          {/* Save Button */}
          <button
            type="submit"
            className="health-profile-submit"
          >
            Save & Continue
            <span>&#8594;</span>
          </button>

        </form>
      </section>
    </main>
  );
}

export default HealthProfile;
