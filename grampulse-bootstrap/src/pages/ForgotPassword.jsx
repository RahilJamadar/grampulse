import { useState } from "react";
import { auth } from "../services/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("Password reset link sent! Check your inbox.");
    } catch (err) {
      console.error("Reset error:", err);
      toast.error("Failed to send reset link. Please check your email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0" }}
    >
      <div
        className="card shadow p-4"
        style={{ maxWidth: "400px", width: "100%", backgroundColor: "#2a2a2a" }}
      >
        <h3 className="text-center mb-3" style={{ color: "#5D743C" }}>
          GramPuls
        </h3>
        <p className="text-center mb-4" style={{ color: "#8fa88a" }}>
          Reset your password
        </p>

        <form onSubmit={handleReset}>
          <div className="mb-3">
            <label htmlFor="resetEmail" className="form-label" style={{ color: "#a3b78c" }}>
              Email
            </label>
            <input
              type="email"
              className="form-control bg-dark text-light border-secondary"
              id="resetEmail"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn"
            style={{ backgroundColor: "#5D743C", color: "#f0f0f0" }}
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="mt-3 text-center" style={{ color: "#8fa88a" }}>
          Back to{" "}
          <Link to="/login" className="fw-bold" style={{ color: "#5D743C" }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
