import { useEffect, useState, useCallback } from "react";
import { auth } from "../services/firebase";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { toast } from "react-toastify";
import { updateProfile, updatePassword } from "firebase/auth";
import { motion } from "framer-motion";
import { FiUser, FiLock, FiCalendar, FiLogOut, FiAward, FiActivity, FiArrowRight } from "react-icons/fi";

function UserProfile() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const navigate = useNavigate();
  const user = auth.currentUser;

  const getBackendURL = useCallback(() => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }, []);

  const fetchReports = useCallback(async (uid) => {
    try {
      const res = await fetch(`${getBackendURL()}/api/reports?uid=${uid}`);
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  }, [getBackendURL]);

  useEffect(() => {
    if (user) {
      setNewName(user.displayName || "");
      fetchReports(user.uid);
    }
  }, [user, fetchReports]);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      toast.success("👋 Logged out successfully");
      navigate("/");
    } catch (err) {
      toast.error("Logout failed");
    }
  };

  const handleUpdateProfile = async () => {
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
      toast.error("Security update failed. You may need to re-login.");
    }
  };

  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;
  const impactScore = resolvedCount * 10 + reports.length * 2;

  const earnedBadges = [];
  if (resolvedCount >= 5) earnedBadges.push({ title: "Champion", icon: "🧹", color: "#10B981" });
  if (reports.length >= 10) earnedBadges.push({ title: "Contributor", icon: "📮", color: "#FFB000" });
  if (reports.length >= 1) earnedBadges.push({ title: "Responder", icon: "🚀", color: "#3B82F6" });

  return (
    <div className="min-vh-100 pb-5" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      
      <div className="container py-5 mt-lg-4">
        <div className="row g-4">
          
          {/* Left Column: Profile Card */}
          <div className="col-lg-4">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card border-0 p-4 text-center mb-4 shadow-lg"
              style={{ backgroundColor: "#16191C", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.05)" }}
            >
              <div className="position-relative d-inline-block mx-auto mb-3">
                <img
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.displayName || "User"}&backgroundColor=fbbf24`}
                  alt="Avatar"
                  className="rounded-circle shadow-lg"
                  style={{ width: "100px", height: "100px", border: "4px solid #0F1113" }}
                />
                <div className="position-absolute bottom-0 end-0 bg-success border border-dark rounded-circle" style={{ width: '20px', height: '20px' }}></div>
              </div>
              <h4 className="fw-bold text-white mb-1">{user?.displayName || "Citizen User"}</h4>
              <p className="text-secondary small mb-4">{user?.email}</p>
              
              <div className="d-flex justify-content-center gap-4 py-3 border-top border-bottom border-secondary border-opacity-10 mb-4">
                <div>
                  <div className="fw-bold text-white">{reports.length}</div>
                  <div className="x-small text-secondary uppercase tracking-wider">Reports</div>
                </div>
                <div>
                  <div className="fw-bold text-warning">{impactScore}</div>
                  <div className="x-small text-secondary uppercase tracking-wider">Score</div>
                </div>
              </div>

              <div className="text-start space-y-3 mb-4">
                <div className="small text-secondary d-flex align-items-center gap-2">
                  <FiCalendar className="text-warning" /> Joined {user?.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : "N/A"}
                </div>
              </div>

              <button className="btn btn-outline-danger w-100 py-2 rounded-3 d-flex align-items-center justify-content-center gap-2" onClick={handleLogout}>
                <FiLogOut /> Sign Out
              </button>
            </motion.div>

            {/* Badges Widget */}
            <div className="card border-0 p-4 shadow-sm" style={{ backgroundColor: "#16191C", borderRadius: "24px" }}>
              <h6 className="text-white fw-bold mb-4 d-flex align-items-center gap-2">
                <FiAward className="text-warning" /> Earned Badges
              </h6>
              <div className="d-flex flex-wrap gap-2">
                {earnedBadges.length > 0 ? earnedBadges.map((badge, i) => (
                  <span key={i} className="badge bg-dark border border-secondary border-opacity-25 px-3 py-2 text-white">
                    {badge.icon} {badge.title}
                  </span>
                )) : <span className="text-secondary small">Start reporting to unlock.</span>}
              </div>
            </div>
          </div>

          {/* Right Column: Settings & Activity */}
          <div className="col-lg-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card border-0 p-4 p-md-5 mb-4 shadow-lg"
              style={{ backgroundColor: "#16191C", borderRadius: "24px" }}
            >
              <h5 className="text-white fw-bold mb-5 d-flex align-items-center gap-2">
                <FiActivity className="text-warning" /> Account Management
              </h5>

              <div className="row g-4">
                <div className="col-md-6">
                  <label className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2 d-block">Public Name</label>
                  <div className="input-group">
                    <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiUser /></span>
                    <input
                      type="text"
                      className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2 d-block">Update Security Key</label>
                  <div className="input-group">
                    <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiLock /></span>
                    <input
                      type="password"
                      className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <div className="col-12 mt-4 text-end">
                  <button className="btn btn-warning px-5 py-2 fw-bold rounded-3 shadow-sm" onClick={handleUpdateProfile}>
                    Save Profile Changes
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Recent Activity */}
            <div className="card border-0 p-4 shadow-lg" style={{ backgroundColor: "#16191C", borderRadius: "24px" }}>
              <h5 className="text-white fw-bold mb-4 d-flex align-items-center gap-2">
                <FiArrowRight className="text-warning" /> Recent Timeline
              </h5>
              <div className="list-group list-group-flush">
                {loading ? (
                  <p className="text-secondary p-3">Syncing timeline...</p>
                ) : reports.length === 0 ? (
                  <p className="text-secondary p-3">No activity detected.</p>
                ) : (
                  reports.slice(0, 5).map((r) => (
                    <div key={r._id} className="list-group-item bg-transparent border-secondary border-opacity-10 px-0 py-3 d-flex justify-content-between align-items-center">
                      <div>
                        <div className="text-white fw-bold small">{r.title}</div>
                        <div className="x-small text-secondary">{r.category} • {new Date(r.createdAt).toLocaleDateString()}</div>
                      </div>
                      <span className={`badge ${r.status === 'Resolved' ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning'} border-0 px-3 py-2`}>
                        {r.status || "Submitted"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.15em; }
        .input-group-text { border-radius: 10px 0 0 10px; border-right: none; }
        .form-control { border-radius: 0 10px 10px 0; color-scheme: dark; border-left: none; }
        .form-control:focus { border-color: rgba(251, 191, 36, 0.4) !important; background-color: #000 !important; }
      `}</style>
    </div>
  );
}

export default UserProfile;