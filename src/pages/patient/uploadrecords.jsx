
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/medivault-logo.png";
import "../../App.css";

const STORAGE_KEY = "medivaultMedicalRecords";

function UploadRecords() {
  const navigate = useNavigate();

  const [recordType, setRecordType] = useState("");
  const [hospital, setHospital] = useState("");
  const [department, setDepartment] = useState("");
  const [recordDate, setRecordDate] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);

  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [error, setError] = useState("");

  // Handle document selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please upload only PDF, JPG, JPEG or PNG files.");
      e.target.value = "";
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      e.target.value = "";
      setFile(null);
      return;
    }

    setError("");
    setFile(selectedFile);
  };

  // Save records to browser storage
  const saveRecords = (updatedRecords) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedRecords)
      );

      setRecords(updatedRecords);
      return true;
    } catch {
      setError(
        "Browser storage is full. Try a smaller file or remove an existing record."
      );
      return false;
    }
  };

  // Add a new medical record
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !recordType ||
      !hospital.trim() ||
      !department ||
      !recordDate ||
      !file
    ) {
      setError(
        "Please complete all required fields and select a document."
      );
      return;
    }

    if (recordDate > new Date().toISOString().split("T")[0]) {
      setError("Record date cannot be in the future.");
      return;
    }

    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () =>
          reject(new Error("Unable to read the file."));

        reader.readAsDataURL(file);
      });

      const newRecord = {
        id: Date.now(),
        recordType,
        hospital: hospital.trim(),
        department,
        recordDate,
        description: description.trim(),
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileData,
      };

      const updatedRecords = [...records, newRecord];

      if (!saveRecords(updatedRecords)) {
        return;
      }

      alert("Medical record added successfully!");

      setRecordType("");
      setHospital("");
      setDepartment("");
      setRecordDate("");
      setDescription("");
      setFile(null);

      e.target.reset();
    } catch {
      setError(
        "Unable to process the selected document. Please try again."
      );
    }
  };

  // Remove an existing record
  const handleRemoveRecord = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this medical record?"
    );

    if (!confirmed) return;

    const updatedRecords = records.filter(
      (record) => record.id !== id
    );

    saveRecords(updatedRecords);
  };

  // Remove selected file
  const handleRemoveFile = () => {
    setFile(null);

    const input = document.getElementById("medical-upload-input");

    if (input) {
      input.value = "";
    }
  };

  // Continue to patient QR page
  const handleContinue = () => {
    navigate("/patient/qr");
  };

  return (
    <main className="records-page">
      <section className="records-container">

        {/* Back Button */}
        <button
          type="button"
          className="records-back-top"
          onClick={() => navigate("/patient/healthprofile")}
        >
          ← Back
        </button>

        {/* Logo */}
        <div className="records-header">
          <img
            src={logo}
            alt="MediVault 360 Logo"
            className="records-logo"
          />

          <span className="records-step">
            PATIENT REGISTRATION
          </span>
        </div>

        {/* Progress */}
        <div className="records-progress">
          <div className="progress-line completed"></div>
          <div className="progress-line active"></div>
          <div className="progress-line"></div>
        </div>

        {/* Heading */}
        <div className="records-heading">
          <h1>Add Medical Records</h1>

          <p>
            Securely add your medical documents and keep your
            healthcare history organized in one place.
          </p>
        </div>

        {/* Medical Record Form */}
        <form onSubmit={handleSave}>

          <div className="records-section">
            <h3>Medical Record Information</h3>

            {/* Record Type */}
            <div className="records-field">
              <label htmlFor="recordType">
                Record Type <span>*</span>
              </label>

              <select
                id="recordType"
                value={recordType}
                onChange={(e) => setRecordType(e.target.value)}
                required
              >
                <option value="">Select record type</option>
                <option value="Prescription">Prescription</option>
                <option value="Lab Report">Lab Report</option>
                <option value="Scan / Imaging Report">
                  Scan / Imaging Report
                </option>
                <option value="Surgery / Hospital Summary">
                  Surgery / Hospital Summary
                </option>
                <option value="Discharge Summary">
                  Discharge Summary
                </option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Hospital and Department */}
            <div className="records-grid">

              <div className="records-field">
                <label htmlFor="hospital">
                  Hospital / Clinic <span>*</span>
                </label>

                <input
                  id="hospital"
                  type="text"
                  placeholder="Enter hospital or clinic name"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  required
                />
              </div>

              <div className="records-field">
                <label htmlFor="department">
                  Department <span>*</span>
                </label>

                <select
                  id="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                >
                  <option value="">Select department</option>
                  <option value="General Medicine">General Medicine</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="Gynecology">Gynecology</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Oncology">Oncology</option>
                  <option value="Other">Other</option>
                </select>
              </div>

            </div>

            {/* Date and Description */}
            <div className="records-grid">

              <div className="records-field">
                <label htmlFor="recordDate">
                  Record Date <span>*</span>
                </label>

                <input
                  id="recordDate"
                  type="date"
                  value={recordDate}
                  onChange={(e) => setRecordDate(e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="records-field">
                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  rows="4"
                  placeholder="Enter a short description about this medical record..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

            </div>
          </div>

          {/* Document Upload */}
          <div className="records-section">
            <h3>Upload Medical Document</h3>

            <label
              htmlFor="medical-upload-input"
              className="upload-box"
            >
              <div className="upload-icon">↑</div>

              <strong>Choose a file to upload</strong>

              <p>PDF, JPG, JPEG or PNG · Maximum 5 MB</p>

              <span className="upload-browse">
                Browse Files
              </span>

              <input
                id="medical-upload-input"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
            </label>

            {/* Selected File */}
            {file && (
              <div className="selected-file">
                <div className="selected-file-info">
                  <span className="selected-file-icon">📄</span>

                  <div>
                    <strong>{file.name}</strong>
                    <small>
                      {(file.size / 1024).toFixed(1)} KB
                    </small>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveFile}
                  aria-label="Remove selected file"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <p className="records-error" role="alert">
              {error}
            </p>
          )}

          {/* Add Record */}
          <button
            type="submit"
            className="add-record-btn"
          >
            + Add Medical Record
          </button>

        </form>

        {/* Saved Medical Records */}
        {records.length > 0 && (
          <div className="saved-records">
            <div className="saved-records-heading">
              <h3>Added Medical Records</h3>
              <span>{records.length}</span>
            </div>

            {records.map((record) => (
              <div className="saved-record" key={record.id}>

                <div className="saved-record-icon">
                  📄
                </div>

                <div className="saved-record-details">
                  <strong>{record.recordType}</strong>

                  <p>
                    {record.hospital} · {record.department}
                  </p>

                  <small>
                    {record.recordDate} · {record.fileName}
                  </small>

                  {record.description && (
                    <p className="saved-record-description">
                      {record.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className="remove-record-btn"
                  onClick={() => handleRemoveRecord(record.id)}
                >
                  Remove
                </button>

              </div>
            ))}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="records-actions">

          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/patient/healthprofile")}
          >
            ← Back
          </button>

          <button
            type="button"
            className="continue-btn"
            onClick={handleContinue}
          >
            Continue →
          </button>

        </div>

        {/* Footer */}
        <p className="records-footer">
          Your medical information should only be shared with authorized people.
        </p>

      </section>
    </main>
  );
}

export default UploadRecords;
