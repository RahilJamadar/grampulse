import { useState } from "react";
import AdminNavbar from "./AdminNavbar";
import { toast } from "react-toastify";
import { auth } from "../services/firebase";
import {
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
} from "firebase/auth";

function AdminSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All fields are required");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      toast.error("No authenticated user");
      return;
    }

    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      toast.success("✅ Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Firebase password update error:", err);
      toast.error(err.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}>
      <AdminNavbar />
      <div className="container py-5">
        <h2 className="mb-4 fw-bold text-warning">⚙️ Admin Settings</h2>

        <form onSubmit={handlePasswordUpdate} className="bg-dark p-4 rounded border border-secondary" style={{ maxWidth: "500px" }}>
          <div className="mb-3">
            <label className="form-label text-light">Current Password</label>
            <input
              type="password"
              className="form-control bg-dark text-light border-secondary"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-light">New Password</label>
            <input
              type="password"
              className="form-control bg-dark text-light border-secondary"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-light">Confirm New Password</label>
            <input
              type="password"
              className="form-control bg-dark text-light border-secondary"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-warning w-100" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminSettings;