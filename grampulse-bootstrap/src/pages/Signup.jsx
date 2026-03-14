import { useState } from "react";
import { auth, db } from "../services/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiLock, FiArrowRight, FiActivity } from "react-icons/fi";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        name: name,
        role: "citizen",
        createdAt: new Date(),
      });

      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (err) {
      console.error("Signup error:", err);
      toast.error("Signup failed. Email may already be in use.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center p-3" 
         style={{ backgroundColor: "#0a0a0a", fontFamily: "'Inter', sans-serif" }}>
      
      {/* Subtle Ambient Background */}
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ 
        zIndex: 0,
        background: "radial-gradient(circle at 50% 50%, rgba(255, 176, 0, 0.03) 0%, transparent 80%)"
      }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-100" 
        style={{ maxWidth: "440px", zIndex: 1 }}
      >
        {/* Branding */}
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 mb-2">
            <div className="bg-warning rounded-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
              <FiActivity size={20} color="#000" />
            </div>
            <span className="fw-bold fs-4 text-white tracking-tighter">GramPulse</span>
          </Link>
          <h2 className="text-white fw-bold">Join the Pulse</h2>
          <p className="text-secondary small">Register as a Citizen to start reporting.</p>
        </div>

        {/* Signup Card */}
        <div className="card border-0 shadow-lg p-4 p-md-5" 
             style={{ 
               backgroundColor: "rgba(255, 255, 255, 0.02)", 
               backdropFilter: "blur(12px)", 
               border: "1px solid rgba(255,255,255,0.08)", 
               borderRadius: "24px" 
             }}>
          
          <form onSubmit={handleSignup}>
            {/* Full Name Field */}
            <div className="mb-4">
              <label className="form-label text-secondary x-small fw-bold text-uppercase tracking-widest">Full Name</label>
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0 border-secondary border-opacity-25 text-secondary">
                  <FiUser />
                </span>
                <input
                  type="text"
                  className="form-control bg-transparent text-white border-start-0 border-secondary border-opacity-25 py-2"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ boxShadow: 'none' }}
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="mb-4">
              <label className="form-label text-secondary x-small fw-bold text-uppercase tracking-widest">Email Address</label>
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
            <div className="mb-4">
              <label className="form-label text-secondary x-small fw-bold text-uppercase tracking-widest">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0 border-secondary border-opacity-25 text-secondary">
                  <FiLock />
                </span>
                <input
                  type="password"
                  className="form-control bg-transparent text-white border-start-0 border-secondary border-opacity-25 py-2"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ boxShadow: 'none' }}
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-warning w-100 py-3 fw-bold rounded-3 mt-2 d-flex align-items-center justify-content-center gap-2"
              disabled={loading}
              style={{ transition: 'all 0.3s ease' }}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm" role="status"></span>
              ) : (
                <>Create Account <FiArrowRight /></>
              )}
            </button>
          </form>

          {/* Login Redirect */}
          <div className="mt-5 text-center">
            <p className="text-secondary small mb-0">
              Already a member?{" "}
              <Link to="/login" className="text-warning fw-bold text-decoration-none">
                Log in here
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center mt-4 text-secondary x-small opacity-50">
          Citizen Registration Module v2.0
        </p>
      </motion.div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .tracking-widest { letter-spacing: 0.1em; }
        .tracking-tighter { letter-spacing: -0.05em; }
        .form-control:focus { border-color: #ffb000 !important; }
        .input-group-text { border-radius: 10px 0 0 10px; }
        .form-control { border-radius: 0 10px 10px 0; color-scheme: dark; }
      `}</style>
    </div>
  );
}

export default Signup;