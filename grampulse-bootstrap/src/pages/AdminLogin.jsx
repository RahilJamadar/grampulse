import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../services/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiLock, FiMail, FiShield, FiArrowRight } from "react-icons/fi";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getBackendURL = () => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const res = await fetch(`${getBackendURL()}/api/admin-meta?uid=${user.uid}`);
      const meta = await res.json();

      if (!meta.panchayatCode) {
        toast.error("❌ No Panchayat assigned to this account");
        return;
      }

      localStorage.setItem("panchayatCode", meta.panchayatCode);
      toast.success("✅ Authorized Access Granted");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      toast.error("Invalid credentials or unauthorized access");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center p-3" 
         style={{ backgroundColor: "#050505", fontFamily: "'Inter', sans-serif" }}>
      
      {/* Background Grid Pattern for a "Techy" look */}
      <div className="position-fixed top-0 start-0 w-100 h-100 opacity-25" style={{ 
        zIndex: 0,
        backgroundImage: `radial-gradient(#333 1px, transparent 1px)`,
        backgroundSize: "30px 30px"
      }}></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-100" 
        style={{ maxWidth: "420px", zIndex: 1 }}
      >
        {/* Admin Branding */}
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center gap-2 mb-3">
            <div className="p-2 rounded bg-warning shadow-sm">
              <FiShield size={24} color="#000" />
            </div>
            <span className="fw-bold fs-4 text-white tracking-tighter">GramPulse Admin</span>
          </div>
          <div className="badge border border-secondary text-secondary rounded-pill px-3 py-2 small fw-normal">
            <span className="text-success me-2">●</span> Secure Official Gateway
          </div>
        </div>

        {/* Login Card */}
        <div className="card border-0 shadow-2xl p-4 p-md-5" 
             style={{ 
               backgroundColor: "#111", 
               border: "1px solid rgba(255,255,255,0.1) !important", 
               borderRadius: "16px" 
             }}>
          
          <form onSubmit={handleLogin}>
            {/* Email Field */}
            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold text-uppercase tracking-widest">Administrator ID</label>
              <div className="input-group">
                <span className="input-group-text bg-black border-secondary border-opacity-25 text-secondary">
                  <FiMail />
                </span>
                <input
                  type="email"
                  className="form-control bg-black text-white border-secondary border-opacity-25 py-2"
                  placeholder="admin@panchayat.gov"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ boxShadow: 'none' }}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold text-uppercase tracking-widest">Access Key</label>
              <div className="input-group">
                <span className="input-group-text bg-black border-secondary border-opacity-25 text-secondary">
                  <FiLock />
                </span>
                <input
                  type="password"
                  className="form-control bg-black text-white border-secondary border-opacity-25 py-2"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ boxShadow: 'none' }}
                  required
                />
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="btn btn-warning w-100 py-3 fw-bold rounded-3 mt-2 d-flex align-items-center justify-content-center gap-2 shadow-lg"
              disabled={loading}
              style={{ letterSpacing: '0.5px' }}
            >
              {loading ? (
                <div className="spinner-border spinner-border-sm" role="status"></div>
              ) : (
                <>Enter Dashboard <FiArrowRight /></>
              )}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link to="/" className="text-secondary x-small text-decoration-none hover-white">
              ← Return to Main Portal
            </Link>
          </div>
        </div>

        {/* Footnote */}
        <div className="mt-5 text-center">
          <div className="d-flex align-items-center justify-content-center gap-3 text-secondary x-small opacity-50">
            <span>Encrypted Tunnel</span>
            <span>•</span>
            <span>IP Logged</span>
            <span>•</span>
            <span>Auth v3.4</span>
          </div>
        </div>
      </motion.div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .tracking-widest { letter-spacing: 0.12em; }
        .form-control:focus { border-color: #ffb000 !important; background-color: #000 !important; }
        .input-group-text { border-radius: 8px 0 0 8px; border-right: none; }
        .form-control { border-radius: 0 8px 8px 0; color-scheme: dark; border-left: none; }
        .hover-white:hover { color: white !important; transition: 0.3s; }
      `}</style>
    </div>
  );
}

export default AdminLogin;