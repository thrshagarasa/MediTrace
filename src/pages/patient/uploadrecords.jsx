
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

  const saveRecords = (updatedRecords) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
      setRecords(updatedRecords);
      return true;
    } catch {
      setError(
        "Browser storage is full. Try a smaller file or remove an existing record."
      );
      return false;
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!recordType || !hospital.trim() || !department || !recordDate || !file) {
      setError("Please complete all required fields and select a document.");
      return;
    }

    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read the file."));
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
      setError("Unable to process the selected document. Please try again.");
    }
  };

  const handleRemoveRecord = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this medical record?"
    );

    if (!confirmed) return;

    const updatedRecords = records.filter((record) => record.id !== id);
    saveRecords(updatedRecords);
  };

  const handleContinue = () => {
    navigate("/patient/qr");
  };

  return (
    <div className="records-page">
      <div className="records-container">

        <div className="records-header">
          <div className="records-logo">MediVault 360</div>
          <span className="records-step">Patient Registration</span>
        </div>

        <div className="records-progress">
          <div className="progress-line completed"></div>
          <div className="progress-line active"></div>
          <div className="progress-line"></div>
        </div>

        <div className="records-heading">
          <h1>Add Medical Records</h1>
          <p>
            Securely add your medical documents and keep your healthcare
            history organized in one place.
          </p>
        </div>

        <form onSubmit={handleSave}>
          <div className="records-section">
            <h3>Medical Record Information</h3>

            <label>
              Record Type <span>*</span>
            </label>

            <select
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
              <option value="Discharge Summary">Discharge Summary</option>
              <option value="Other">Other</option>
            </select>

            <div className="records-grid">
              <div>
                <label>
                  Hospital / Clinic <span>*</span>
                </label>

                <input
                  type="text"
                  placeholder="Enter hospital or clinic name"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>
                  Department <span>*</span>
                </label>

                <select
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

            <label>
              Record Date <span>*</span>
            </label>

            <input
              type="date"
              value={recordDate}
              onChange={(e) => setRecordDate(e.target.value)}
              max={new Date().toISOString().split("T")[0]}
              required
            />

            <label>Description</label>

            <textarea
              rows="4"
              placeholder="Enter a short description about this medical record..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="records-section">
            <h3>Upload Medical Document</h3>

            <label className="upload-box">
              <div className="upload-icon">↑</div>
              <strong>Choose a file to upload</strong>
              <p>PDF, JPG, JPEG or PNG (Maximum 5 MB)</p>

              <input
                id="medical-upload-input"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
            </label>

            {file && (
              <div className="selected-file">
                <span>📄 {file.name}</span>

                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    const input = document.getElementById("medical-upload-input");
                    if (input) input.value = "";
                  }}
                >
                  Remove
                </button>
              </div>
            )}

            <input
              id="medical-file"
              type="hidden"
              value=""
              readOnly
            />
          </div>

          {error && (
            <p className="records-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="add-record-btn">
            + Add Medical Record
          </button>
        </form>

        {records.length > 0 && (
          <div className="saved-records">
            <h3>Added Medical Records ({records.length})</h3>

            {records.map((record) => (
              <div className="saved-record" key={record.id}>
                <div>
                  <strong>{record.recordType}</strong>
                  <p>
                    {record.hospital} · {record.department}
                  </p>
                  <small>
                    {record.recordDate} · {record.fileName}
                  </small>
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

        <div className="records-actions">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/patient/healthprofile")}
          >
            Back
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

      </div>
    </div>
  );
}

export default UploadRecords;
