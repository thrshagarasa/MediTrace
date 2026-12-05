import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AccessRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDuration, setSelectedDuration] = useState({});
  const [processing, setProcessing] = useState(null);

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("patientToken");

      if (!token) {
        navigate("/patient/login");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/access/patient/requests",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load requests");
      }

      setRequests(data.requests || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const respondToRequest = async (requestId, action) => {
    try {
      setProcessing(requestId);
      setError("");

      const token = localStorage.getItem("patientToken");

      const body = { action };

      if (action === "APPROVE") {
        body.duration = Number(selectedDuration[requestId] || 15);
      }

      const response = await fetch(
        `http://localhost:5000/api/access/patient/requests/${requestId}/respond`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed");
      }

      alert(data.message);
      await fetchRequests();

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(null);
    }
  };

  // Revoke doctor access
  const revokeAccess = async (requestId) => {
    const confirmRevoke = window.confirm(
      "Are you sure you want to revoke this doctor's access?"
    );

    if (!confirmRevoke) return;

    try {
      setProcessing(requestId);
      setError("");

      const token = localStorage.getItem("patientToken");

      const response = await fetch(
        `http://localhost:5000/api/access/patient/requests/${requestId}/revoke`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not revoke access");
      }

      alert(data.message);
      await fetchRequests();

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(null);
    }
  };

  const pendingCount = requests.filter(
    request => request.status === "PENDING"
  ).length;

  if (loading) {
    return <h2 style={{ padding: "30px" }}>Loading requests...</h2>;
  }

  return (
    <main style={styles.page}>
      <section style={styles.container}>

        <button
          onClick={() => navigate("/patient/uploadrecords")}
          style={styles.backButton}
        >
          ← Back
        </button>

        <h1 style={styles.heading}>Access Requests</h1>

        <p style={styles.subtitle}>
          Manage doctors requesting permission to view your medical records.
        </p>

        <div style={styles.summary}>
          <h3>{pendingCount}</h3>
          <p>Pending Requests</p>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        {requests.length === 0 ? (
          <div style={styles.empty}>
            <h3>No Access Requests</h3>
            <p>You haven't received any doctor access requests yet.</p>
          </div>
        ) : (
          requests.map(request => {
            const expired =
              request.expires_at &&
              new Date(request.expires_at).getTime() <= Date.now();

            const revoked = Boolean(request.revoked_at);

            return (
              <div style={styles.card} key={request.requestId}>

                <div style={styles.doctorInfo}>
                  <div style={styles.avatar}>👨‍⚕️</div>

                  <div>
                    <h3>{request.doctorName}</h3>
                    <p>{request.hospital}</p>
                    <small>
                      Medical ID: {request.medicalId || "Not available"}
                    </small>
                  </div>
                </div>

                <p style={styles.date}>
                  Requested: {new Date(request.requested_at).toLocaleString()}
                </p>

                <p style={styles.status}>
                  Status: <strong>{request.status}</strong>
                </p>

                {request.status === "PENDING" && (
                  <>
                    <label style={styles.label}>
                      Select Access Duration
                    </label>

                    <select
                      style={styles.select}
                      value={selectedDuration[request.requestId] || 15}
                      onChange={event =>
                        setSelectedDuration({
                          ...selectedDuration,
                          [request.requestId]: event.target.value
                        })
                      }
                    >
                      <option value={15}>15 Minutes</option>
                      <option value={60}>1 Hour</option>
                      <option value={240}>4 Hours</option>
                    </select>

                    <div style={styles.buttons}>
                      <button
                        style={styles.approve}
                        disabled={processing === request.requestId}
                        onClick={() =>
                          respondToRequest(request.requestId, "APPROVE")
                        }
                      >
                        Approve
                      </button>

                      <button
                        style={styles.reject}
                        disabled={processing === request.requestId}
                        onClick={() =>
                          respondToRequest(request.requestId, "REJECT")
                        }
                      >
                        Reject
                      </button>
                    </div>
                  </>
                )}

                {request.status === "APPROVED" && (
                  <div style={styles.permissionBox}>
                    <p>
                      Access: <strong>
                        {revoked ? "REVOKED" : expired ? "EXPIRED" : "ACTIVE"}
                      </strong>
                    </p>

                    {request.expires_at && (
                      <p>
                        Expires:{" "}
                        {new Date(request.expires_at).toLocaleString()}
                      </p>
                    )}

                    {!revoked && !expired && (
                      <button
                        style={styles.revoke}
                        disabled={processing === request.requestId}
                        onClick={() => revokeAccess(request.requestId)}
                      >
                        {processing === request.requestId
                          ? "Processing..."
                          : "Revoke Access"}
                      </button>
                    )}
                  </div>
                )}

              </div>
            );
          })
        )}

      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f7fc",
    padding: "35px 15px"
  },
  container: {
    maxWidth: "750px",
    margin: "auto"
  },
  backButton: {
    padding: "10px 18px",
    border: "none",
    background: "#e1eaf5",
    borderRadius: "8px",
    cursor: "pointer"
  },
  heading: {
    color: "#123b67",
    marginTop: "25px"
  },
  subtitle: {
    color: "#667085"
  },
  summary: {
    background: "#ffffff",
    padding: "18px",
    borderRadius: "12px",
    margin: "25px 0",
    textAlign: "center"
  },
  empty: {
    background: "#ffffff",
    padding: "35px",
    textAlign: "center",
    borderRadius: "12px"
  },
  card: {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "12px",
    marginBottom: "18px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.06)"
  },
  doctorInfo: {
    display: "flex",
    alignItems: "center",
    gap: "15px"
  },
  avatar: {
    fontSize: "35px"
  },
  date: {
    color: "#667085",
    fontSize: "13px",
    marginTop: "20px"
  },
  status: {
    color: "#344054"
  },
  label: {
    display: "block",
    marginTop: "18px",
    marginBottom: "8px"
  },
  select: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccd5e0"
  },
  buttons: {
    display: "flex",
    gap: "12px",
    marginTop: "18px"
  },
  approve: {
    flex: 1,
    padding: "12px",
    background: "#087b55",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer"
  },
  reject: {
    flex: 1,
    padding: "12px",
    background: "#d92d20",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer"
  },
  revoke: {
    width: "100%",
    padding: "12px",
    marginTop: "12px",
    background: "#b42318",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer"
  },
  permissionBox: {
    background: "#f2f4f7",
    padding: "15px",
    borderRadius: "8px",
    marginTop: "15px"
  },
  error: {
    color: "#d92d20",
    background: "#fee4e2",
    padding: "12px",
    borderRadius: "8px"
  }
};

export default AccessRequests;