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
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card shadow p-4" style={{ maxWidth: "400px", width: "100%" }}>
        <h3 className="text-center mb-3" style={{ color: "#5D743c" }}>GramPuls</h3>
        <p className="text-center text-muted mb-4">Reset your password</p>

        <form onSubmit={handleReset}>
          <div className="form-floating mb-3">
            <input
              type="email"
              className="form-control"
              id="resetEmail"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="resetEmail">Email</label>
          </div>

          <button
            type="submit"
            className="btn w-100"
            style={{ backgroundColor: "#5D743c", color: "#fff" }}
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="mt-3 text-center text-muted">
          Back to{" "}
          <Link to="/" className="fw-bold" style={{ color: "#FFB955" }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;