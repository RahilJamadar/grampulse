import { useState } from "react";
import { auth } from "../services/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiMail, FiLock, FiArrowRight, FiActivity } from "react-icons/fi";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Logged in successfully!");
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      toast.error("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center p-3" 
         style={{ backgroundColor: "#0a0a0a", fontFamily: "'Inter', sans-serif" }}>
      
      {/* Background Decorative Element */}
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ 
        zIndex: 0,
        background: "radial-gradient(circle at 50% 50%, rgba(255, 176, 0, 0.05) 0%, transparent 80%)"
      }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-100" 
        style={{ maxWidth: "420px", zIndex: 1 }}
      >
        {/* Logo / Branding */}
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 mb-2">
            <div className="bg-warning rounded-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
              <FiActivity size={20} color="#000" />
            </div>
            <span className="fw-bold fs-4 text-white letter-spacing-tight">GramPulse</span>
          </Link>
          <h2 className="text-white fw-bold">Welcome Back</h2>
          <p className="text-secondary small">Citizen Portal Access</p>
        </div>

        {/* Login Card */}
        <div className="card border-0 shadow-lg p-4 p-md-5" 
             style={{ backgroundColor: "rgba(255, 255, 255, 0.03)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px" }}>
          
          <form onSubmit={handleLogin}>
            {/* Email Field */}
            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold text-uppercase tracking-wider" style={{ letterSpacing: '1px' }}>
                Email Address
              </label>
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0 border-secondary border-opacity-25 text-secondary">
                  <FiMail />
                </span>
                <input
                  type="email"
                  className="form-control bg-transparent text-white border-start-0 border-secondary border-opacity-25 py-2"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ boxShadow: 'none' }}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="mb-3">
              <div className="d-flex justify-content-between">
                <label className="form-label text-secondary small fw-bold text-uppercase tracking-wider" style={{ letterSpacing: '1px' }}>
                  Password
                </label>
                <Link to="/forgot-password" size="sm" className="text-decoration-none text-warning x-small fw-bold">
                  Forgot?
                </Link>
              </div>
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0 border-secondary border-opacity-25 text-secondary">
                  <FiLock />
                </span>
                <input
                  type="password"
                  className="form-control bg-transparent text-white border-start-0 border-secondary border-opacity-25 py-2"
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
              className="btn btn-warning w-100 py-3 fw-bold rounded-3 mt-3 d-flex align-items-center justify-content-center gap-2"
              disabled={loading}
              style={{ transition: 'all 0.3s ease' }}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              ) : (
                <>Sign In <FiArrowRight /></>
              )}
            </button>
          </form>

          {/* Social / Alternative Links */}
          <div className="mt-5 pt-3 border-top border-secondary border-opacity-25 text-center">
            <p className="text-secondary small mb-0">
              New to GramPulse?{" "}
              <Link to="/signup" className="text-warning fw-bold text-decoration-none">
                Create an account
              </Link>
            </p>
          </div>
        </div>
        
        <p className="text-center mt-4 text-secondary x-small opacity-50">
          Secure Citizen Authentication Module v2.0
        </p>
      </motion.div>

      <style>{`
        .x-small { font-size: 0.75rem; }
        .form-control:focus { border-color: #ffb000 !important; }
        .input-group-text { border-radius: 8px 0 0 8px; }
        .form-control { border-radius: 0 8px 8px 0; color-scheme: dark; }
        .letter-spacing-tight { letter-spacing: -1px; }
      `}</style>
    </div>
  );
}

export default Login;