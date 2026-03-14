import { useState, useCallback } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebase";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";
import { motion } from "framer-motion";
import { FiMail, FiLock, FiMapPin, FiSend, FiRefreshCw, FiCheckCircle } from "react-icons/fi";

function InviteAdmin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [panchayatCode, setPanchayatCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [created, setCreated] = useState(false);

    const getBackendURL = useCallback(() => {
        const host = window.location.hostname;
        return `http://${host}:5000`;
    }, []);

    const generatePassword = () => {
        const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        let pass = "";
        for (let i = 0; i < 14; i++) {
            pass += charset[Math.floor(Math.random() * charset.length)];
        }
        setPassword(pass);
        toast.info("Secure password generated");
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        if (!email || !panchayatCode) {
            toast.error("⚠️ All fields are mandatory");
            return;
        }

        setLoading(true);
        const finalPassword = password || "GramPulse@2026"; // Fallback if somehow empty

        try {
            // 1. Create Firebase Auth user
            const userCredential = await createUserWithEmailAndPassword(auth, email, finalPassword);
            const uid = userCredential.user.uid;

            // 2. Link UID to Panchayat in MongoDB
            await fetch(`${getBackendURL()}/api/admin-meta`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid, email, panchayatCode }),
            });

            // 3. Send automated invitation email
            await fetch(`${getBackendURL()}/api/invite-admin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password: finalPassword, panchayatCode }),
            });

            toast.success("✅ Credentials sent to " + email);
            setCreated(true);
        } catch (err) {
            console.error("Invite error:", err);
            toast.error(err.code === "auth/email-already-in-use" 
                ? "❌ This email is already registered" 
                : "❌ System error during invitation");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 pb-5" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
            <AdminNavbar />
            
            <div className="container py-5 mt-lg-4">
                <div className="row justify-content-center">
                    <div className="col-lg-5 col-md-8">
                        
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center mb-5"
                        >
                            <h2 className="fw-bold text-white mb-2">Onboard New Admin</h2>
                            <p className="text-secondary small uppercase tracking-widest">Provision access for local panchayat officials</p>
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="card border-0 shadow-lg p-4 p-md-5"
                            style={{ backgroundColor: "#16191C", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.05)" }}
                        >
                            {created ? (
                                <div className="text-center py-4">
                                    <div className="display-4 text-success mb-4"><FiCheckCircle /></div>
                                    <h4 className="text-white fw-bold mb-3">Access Provisioned</h4>
                                    <p className="text-secondary mb-4 small">
                                        Invitation sent to <strong>{email}</strong>. <br/> 
                                        They can now access the {panchayatCode} dashboard.
                                    </p>
                                    <button 
                                        className="btn btn-outline-warning w-100 py-3 rounded-3 fw-bold"
                                        onClick={() => {setCreated(false); setEmail(""); setPassword(""); setPanchayatCode("");}}
                                    >
                                        Invite Another Admin
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleInvite}>
                                    {/* Email Field */}
                                    <div className="mb-4">
                                        <label className="x-small fw-bold text-secondary text-uppercase tracking-wider mb-2 d-block">Official Email</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiMail /></span>
                                            <input
                                                type="email"
                                                className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                                                placeholder="admin@panchayat.gov"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Password Field */}
                                    <div className="mb-4">
                                        <label className="x-small fw-bold text-secondary text-uppercase tracking-wider mb-2 d-block">Temporary Password</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiLock /></span>
                                            <input
                                                type="text"
                                                className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="Create or Generate"
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-dark border-secondary border-opacity-25 text-warning"
                                                onClick={generatePassword}
                                            >
                                                <FiRefreshCw />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Panchayat Code Field */}
                                    <div className="mb-5">
                                        <label className="x-small fw-bold text-secondary text-uppercase tracking-wider mb-2 d-block">Panchayat Jurisdiction</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-dark border-secondary border-opacity-25 text-secondary"><FiMapPin /></span>
                                            <input
                                                type="text"
                                                className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                                                placeholder="e.g. GA-VERNA-01"
                                                value={panchayatCode}
                                                onChange={(e) => setPanchayatCode(e.target.value)}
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
                                            <>Dispatch Invitation <FiSend /></>
                                        )}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                        
                        <p className="text-center mt-5 text-secondary x-small opacity-50">
                            Secure Provisioning Protocol v4.0 • Logged Session
                        </p>
                    </div>
                </div>
            </div>

            <style>{`
                .x-small { font-size: 0.7rem; }
                .tracking-widest { letter-spacing: 0.15em; }
                .tracking-wider { letter-spacing: 0.05em; }
                .uppercase { text-transform: uppercase; }
                .form-control:focus { border-color: #fbbf24 !important; }
                .input-group-text { border-radius: 10px 0 0 10px; }
                .form-control { border-radius: 0 10px 10px 0; color-scheme: dark; }
                .btn-dark:hover { background-color: #000 !important; }
            `}</style>
        </div>
    );
}

export default InviteAdmin;