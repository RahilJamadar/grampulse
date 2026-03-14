import { useState } from "react";
import { auth } from "../services/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { FiMail, FiArrowLeft, FiSend, FiCheckCircle, FiActivity } from "react-icons/fi";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("Recovery link dispatched");
      setSent(true);
    } catch (err) {
      console.error("Reset error:", err);
      toast.error("Account not found or system error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center p-3" 
         style={{ backgroundColor: "#0a0a0a", fontFamily: "'Inter', sans-serif" }}>
      
      {/* Background Ambient Glow */}
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ 
        zIndex: 0,
        background: "radial-gradient(circle at 50% 50%, rgba(255, 176, 0, 0.03) 0%, transparent 80%)"
      }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-100" 
        style={{ maxWidth: "420px", zIndex: 1 }}
      >
        {/* Branding */}
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 mb-4">
            <div className="bg-warning rounded-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
              <FiActivity size={20} color="#000" />
            </div>
            <span className="fw-bold fs-4 text-white letter-spacing-tight">GramPulse</span>
          </Link>
        </div>

        <div className="card border-0 shadow-lg p-4 p-md-5" 
             style={{ backgroundColor: "rgba(255, 255, 255, 0.02)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "24px" }}>
          
          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.div 
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="text-white fw-bold mb-2">Recover Access</h3>
                <p className="text-secondary small mb-4">Enter your registered email to receive a secure password reset link.</p>

                <form onSubmit={handleReset}>
                  <div className="mb-4">
                    <label className="form-label text-secondary x-small fw-bold text-uppercase tracking-widest">Email Address</label>
                    <div className="input-group">
                      <span className="input-group-text bg-transparent border-end-0 border-secondary border-opacity-25 text-secondary">
                        <FiMail />
                      </span>
                      <input
                        type="email"
                        className="form-control bg-transparent text-white border-start-0 border-secondary border-opacity-25 py-2 shadow-none"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-warning w-100 py-3 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>Send Recovery Link <FiSend /></>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-2"
              >
                <div className="text-success mb-3">
                  <FiCheckCircle size={48} />
                </div>
                <h4 className="text-white fw-bold mb-2">Check Your Inbox</h4>
                <p className="text-secondary small mb-4">We've sent recovery instructions to <br/><strong className="text-white">{email}</strong></p>
                <button className="btn btn-dark w-100 border-secondary border-opacity-25 py-2 rounded-3" onClick={() => setSent(false)}>
                  Try another email
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5 text-center border-top border-secondary border-opacity-10 pt-3">
            <Link to="/login" className="text-secondary small text-decoration-none hover-white d-flex align-items-center justify-content-center gap-2">
              <FiArrowLeft /> Back to Login
            </Link>
          </div>
        </div>
      </motion.div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .tracking-widest { letter-spacing: 0.12em; }
        .letter-spacing-tight { letter-spacing: -1px; }
        .input-group-text { border-radius: 10px 0 0 10px; }
        .form-control { border-radius: 0 10px 10px 0; color-scheme: dark; }
        .hover-white:hover { color: #fff !important; }
      `}</style>
    </div>
  );
}

export default ForgotPassword;