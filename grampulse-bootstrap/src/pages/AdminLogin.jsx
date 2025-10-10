import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "react-toastify";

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

      // Fetch panchayatCode from backend or Firestore
      const res = await fetch(`${getBackendURL()}/api/admin-meta?uid=${user.uid}`);
      const meta = await res.json();

      if (!meta.panchayatCode) {
        toast.error("❌ No Panchayat assigned to this account");
        return;
      }

      localStorage.setItem("panchayatCode", meta.panchayatCode);
      toast.success("✅ Logged in successfully");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      toast.error("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5" style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}>
      <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>🔐 Panchayat Admin Login</h2>
      <form onSubmit={handleLogin} className="p-4 rounded shadow" style={{ backgroundColor: "#2a2a2a", maxWidth: "400px" }}>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control bg-dark text-light border-secondary"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control bg-dark text-light border-secondary"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-warning w-100" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default AdminLogin;