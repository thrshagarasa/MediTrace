import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/medivault-logo.png";
import "../../App.css";

const API_URL = "http://localhost:5000/api/records";

function UploadRecords() {
  const navigate = useNavigate();

  const [recordType, setRecordType] = useState("");
  const [hospital, setHospital] = useState("");
  const [department, setDepartment] = useState("");
  const [recordDate, setRecordDate] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);

  const [patientName, setPatientName] = useState("");
  const [doctorName, setDoctorName] = useState("");

  const [records, setRecords] = useState([]);

  const [error, setError] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem("patientToken");

  // Convert extracted date into YYYY-MM-DD
  const formatDate = (value) => {
    if (!value) return "";

    const match = value.match(
      /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/
    );

    if (match) {
      const months = {
        Jan: "01", Feb: "02", Mar: "03",
        Apr: "04", May: "05", Jun: "06",
        Jul: "07", Aug: "08", Sep: "09",
        Oct: "10", Nov: "11", Dec: "12",
      };

      const month = months[
        match[2].charAt(0).toUpperCase() +
        match[2].slice(1).toLowerCase()
      ];

      if (month) {
        return `${match[3]}-${month}-${match[1].padStart(2, "0")}`;
      }
    }

    return value;
  };

  // Load saved records from backend
  const loadRecords = async () => {
    if (!token) {
      setError("Login session not found. Please log in again.");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load records.");
      }

      setRecords(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  // Extract information after selecting a document
  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please upload only PDF, JPG or PNG files.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    if (!token) {
      setError("Login session not found. Please log in again.");
      return;
    }

    setFile(selectedFile);
    setError("");
    setExtracting(true);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${API_URL}/extract`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Document extraction failed."
        );
      }

      const details = data.details || {};

      // Automatically fill extracted information
      if (details.hospital) {
        setHospital(details.hospital);
      }

      if (details.department) {
        setDepartment(details.department);
      }

      if (details.recordDate) {
        setRecordDate(formatDate(details.recordDate));
      }

      if (details.patientName) {
        setPatientName(details.patientName);
      }

      if (details.doctorName) {
        setDoctorName(details.doctorName);
      }

      if (details.recordType) {
        const validTypes = [
          "Prescription",
          "Lab Report",
          "Scan / Imaging Report",
          "Surgery / Hospital Summary",
          "Discharge Summary",
          "Other",
        ];

        const matchedType = validTypes.find(
          (type) =>
            type.toLowerCase() ===
            details.recordType.toLowerCase()
        );

        if (matchedType) {
          setRecordType(matchedType);
        }
      }

      if (
        details.hospital ||
        details.department ||
        details.recordDate ||
        details.patientName ||
        details.doctorName
      ) {
        alert("Document information extracted successfully! Please verify the details.");
      } else {
        alert("Document uploaded for extraction, but no matching details were identified. Please enter them manually.");
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setExtracting(false);
    }
  };

  // Save medical record to backend
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!recordType || !hospital.trim() || !department || !recordDate || !file) {
      setError("Please complete all required fields and select a document.");
      return;
    }

    if (recordDate > new Date().toISOString().split("T")[0]) {
      setError("Record date cannot be in the future.");
      return;
    }

    if (!token) {
      setError("Login session not found. Please log in again.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("recordType", recordType);
      formData.append("hospital", hospital.trim());
      formData.append("department", department);
      formData.append("recordDate", recordDate);
      formData.append("description", description.trim());
      formData.append("file", file);

      const response = await fetch(
        `${API_URL}/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save medical record.");
      }

      alert(`Medical record saved successfully! Record ID: ${data.recordId}`);

      setRecordType("");
      setHospital("");
      setDepartment("");
      setRecordDate("");
      setDescription("");
      setFile(null);
      setPatientName("");
      setDoctorName("");

      const input = document.getElementById("medical-upload-input");

      if (input) input.value = "";

      await loadRecords();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Remove saved record
  const handleRemoveRecord = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this medical record?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove record.");
      }

      await loadRecords();

    } catch (err) {
      setError(err.message);
    }
  };

  // Remove selected file
  const handleRemoveFile = () => {
    setFile(null);

    const input = document.getElementById("medical-upload-input");

    if (input) input.value = "";
  };

  // Continue to QR page
  const handleContinue = () => {
    navigate("/patient/qr");
  };

  return (
    <main className="records-page">
      <section className="records-container">

        <button
          type="button"
          className="records-back-top"
          onClick={() => navigate("/patient/healthprofile")}
        >
          ← Back
        </button>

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

        <div className="records-progress">
          <div className="progress-line completed"></div>
          <div className="progress-line active"></div>
          <div className="progress-line"></div>
        </div>

        <div className="records-heading">
          <h1>Add Medical Records</h1>

          <p>
            Securely add your medical documents and keep your
            healthcare history organized in one place.
          </p>
        </div>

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

            {/* Extracted patient and doctor information */}
            {(patientName || doctorName) && (
              <div className="records-grid">

                {patientName && (
                  <div className="records-field">
                    <label>Extracted Patient Name</label>
                    <input value={patientName} readOnly />
                  </div>
                )}

                {doctorName && (
                  <div className="records-field">
                    <label>Extracted Doctor Name</label>
                    <input value={doctorName} readOnly />
                  </div>
                )}

              </div>
            )}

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

            {extracting && (
              <p>
                Reading your medical document and extracting information...
              </p>
            )}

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

          {error && (
            <p className="records-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="add-record-btn"
            disabled={extracting || saving}
          >
            {saving ? "Saving Record..." : "+ Add Medical Record"}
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
                  <strong>{record.record_type}</strong>

                  <p>
                    {record.hospital} · {record.department}
                  </p>

                  <small>
                    {record.record_date} · {record.file_name}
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

        {/* Navigation */}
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

        <p className="records-footer">
          Your medical information should only be shared with authorized people.
        </p>

      </section>
    </main>
  );
}

export default UploadRecords;