import { useState } from "react";
import AdminNavbar from "./AdminNavbar";
import { toast } from "react-toastify";
import { auth } from "../services/firebase";
import {
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
} from "firebase/auth";
import { motion } from "framer-motion";
import { FiLock, FiShield, FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

function AdminSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all security fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      toast.error("Session expired. Please log in again.");
      return;
    }

    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      
      toast.success("✅ Security credentials updated");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Firebase password update error:", err);
      toast.error(err.message.includes("wrong-password") 
        ? "❌ Current password is incorrect" 
        : "❌ Failed to update security settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <AdminNavbar />
      
      <div className="container py-5 mt-lg-4">
        <div className="row justify-content-center">
          <div className="col-lg-5">
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 text-center text-lg-start"
            >
              <h2 className="fw-bold text-white mb-2">Security Settings</h2>
              <p className="text-secondary small uppercase tracking-widest">Manage administrative access and keys</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card border-0 shadow-lg p-4 p-md-5"
              style={{ backgroundColor: "#16191C", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.05)" }}
            >
              <div className="d-flex align-items-center gap-3 mb-4 p-3 rounded-3" style={{ backgroundColor: "rgba(251, 191, 36, 0.05)", border: "1px solid rgba(251, 191, 36, 0.1)" }}>
                <FiShield className="text-warning fs-4" />
                <div className="x-small text-secondary lh-sm">
                  <strong className="text-warning d-block mb-1 uppercase tracking-wider">Re-authentication Required</strong>
                  You must verify your current identity before updating administrative keys.
                </div>
              </div>

              <form onSubmit={handlePasswordUpdate}>
                {/* Current Password */}
                <div className="mb-4">
                  <label className="x-small fw-bold text-secondary text-uppercase tracking-wider mb-2 d-block">Current Access Key</label>
                  <div className="input-group">
                    <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiLock /></span>
                    <input
                      type="password"
                      className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                      placeholder="Enter current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <hr className="my-4 border-secondary border-opacity-10" />

                {/* New Password */}
                <div className="mb-4">
                  <label className="x-small fw-bold text-secondary text-uppercase tracking-wider mb-2 d-block">New Security Key</label>
                  <div className="input-group">
                    <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiRefreshCw /></span>
                    <input
                      type="password"
                      className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                      placeholder="Minimum 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="mb-5">
                  <label className="x-small fw-bold text-secondary text-uppercase tracking-wider mb-2 d-block">Confirm New Key</label>
                  <div className="input-group">
                    <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiLock /></span>
                    <input
                      type="password"
                      className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-warning w-100 py-3 fw-bold rounded-3 shadow-lg d-flex align-items-center justify-content-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                  ) : (
                    "Commit Security Update"
                  )}
                </button>
              </form>
            </motion.div>

            <div className="mt-4 d-flex align-items-center justify-content-center gap-2 text-danger opacity-75 x-small">
              <FiAlertTriangle />
              <span>Updating this will affect all active sessions.</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.15em; }
        .tracking-wider { letter-spacing: 0.05em; }
        .form-control:focus { border-color: #fbbf24 !important; background-color: #000 !important; color: #fff !important; }
        .input-group-text { border-radius: 10px 0 0 10px; border-right: none; }
        .form-control { border-radius: 0 10px 10px 0; color-scheme: dark; border-left: none; }
      `}</style>
    </div>
  );
}

export default AdminSettings;