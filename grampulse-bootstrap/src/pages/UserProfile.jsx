import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { toast } from "react-toastify";
import { updateProfile, updatePassword } from "firebase/auth";

function UserProfile() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setNewName(user.displayName || "");
      fetchReports(user.uid);
    }
  }, []);

  const fetchReports = async (uid) => {
    try {
      const getBackendURL = () => {
        const host = window.location.hostname;
        return `http://${host}:5000`;
      };
      const res = await fetch(`${getBackendURL()}/api/reports?uid=${uid}`);
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      toast.success("👋 Logged out successfully");
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Failed to logout");
    }
  };

  const handleUpdateProfile = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      if (newName && newName !== user.displayName) {
        await updateProfile(user, { displayName: newName });
        toast.success("✅ Name updated");
      }
      if (newPassword) {
        await updatePassword(user, newPassword);
        toast.success("🔒 Password updated");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Failed to update profile");
    }
  };

  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;
  const impactScore = resolvedCount * 10 + reports.length * 2;

  const earnedBadges = [];
  if (resolvedCount >= 5) earnedBadges.push("🧹 Clean Streets Champion");
  if (reports.length >= 10) earnedBadges.push("📮 Civic Contributor");
  if (reports.length >= 1 && resolvedCount === 0) earnedBadges.push("🚀 First Responder");

  const user = auth.currentUser;

  return (
    <>
      <Navbar />
      <div
        className="container py-5"
        style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}
      >
        <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>
          👤 My Profile
        </h2>

        {user && (
          <div className="mb-4 p-3 rounded shadow" style={{ backgroundColor: "#2a2a2a" }}>
            <div className="d-flex align-items-center mb-3">
              <img
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName || "User"}`}
                alt="Avatar"
                className="rounded-circle me-3"
                style={{ width: "60px", height: "60px", border: "1px solid #555" }}
              />
              <div>
                <h5 className="mb-0">{user.displayName || "Anonymous User"}</h5>
                <small className="text-white">{user.email}</small>
              </div>
            </div>

            {process.env.NODE_ENV === "development" && (
              <p className="mb-1"><strong>UID:</strong> {user.uid}</p>
            )}
            <p className="mb-1"><strong>Joined:</strong> {new Date(user.metadata.creationTime).toLocaleDateString()}</p>
          </div>
        )}

        <div className="mb-4 p-3 rounded shadow" style={{ backgroundColor: "#2a2a2a" }}>
          <h5 style={{ color: "#5D743c" }}>📊 Civic Stats</h5>
          <p><strong>Total Reports:</strong> {reports.length}</p>
          <p><strong>Resolved Reports:</strong> {resolvedCount}</p>
          <p><strong>Impact Score:</strong> {impactScore}</p>
        </div>

        <div className="mb-4 p-3 rounded shadow" style={{ backgroundColor: "#2a2a2a" }}>
          <h5 style={{ color: "#5D743c" }}>🏆 Badges</h5>
          {loading ? (
            <p className="text-white">Loading badges...</p>
          ) : earnedBadges.length > 0 ? (
            <div className="d-flex flex-wrap gap-2">
              {earnedBadges.map((badge, i) => (
                <span key={i} className="badge bg-secondary text-light">{badge}</span>
              ))}
            </div>
          ) : (
            <span className="text-white">No badges earned yet</span>
          )}
        </div>

        <div className="mb-4 p-3 rounded shadow" style={{ backgroundColor: "#2a2a2a" }}>
          <h5 style={{ color: "#5D743c" }}>✏️ Update Profile</h5>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control bg-dark text-light border-secondary"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-control bg-dark text-light border-secondary"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
            />
          </div>
          <button className="btn btn-warning" onClick={handleUpdateProfile}>
            Save Changes
          </button>
        </div>

        <div className="mb-4 p-3 rounded shadow" style={{ backgroundColor: "#2a2a2a" }}>
          <h5 style={{ color: "#5D743c" }}>📁 Recent Activity</h5>
          {loading ? (
            <p className="text-white">Loading reports...</p>
          ) : reports.length === 0 ? (
            <p className="text-white">No reports submitted yet.</p>
          ) : (
            <ul className="list-group list-group-flush">
              {reports.slice(0, 5).map((r) => (
                <li key={r._id} className="list-group-item bg-dark text-light border-secondary">
                  <strong>{r.title}</strong> — {r.category} ({r.status || "Unknown"})
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="text-center">
          <button className="btn btn-outline-light" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </>
  );
}

export default UserProfile;