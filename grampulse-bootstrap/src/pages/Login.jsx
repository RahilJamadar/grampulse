import { useState } from "react";
import { auth } from "../services/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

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
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0" }}
    >
      <div
        className="card p-4 shadow"
        style={{ backgroundColor: "#2a2a2a", maxWidth: "400px", width: "100%" }}
      >
        <h3 className="text-center mb-3" style={{ color: "#FFB955" }}>
          GramPuls
        </h3>
        <p className="text-center text-white mb-4" style={{ color: "#bbb" }}>
          Login to your account
        </p>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label htmlFor="loginEmail" className="form-label" style={{ color: "#ccc" }}>
              Email
            </label>
            <input
              type="email"
              className="form-control bg-dark text-light border-secondary"
              id="loginEmail"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="loginPassword" className="form-label" style={{ color: "#ccc" }}>
              Password
            </label>
            <input
              type="password"
              className="form-control bg-dark text-light border-secondary"
              id="loginPassword"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-warning w-100"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-3 text-center">
          <Link
            to="/forgot-password"
            className="text-decoration-none"
            style={{ color: "#FFB955" }}
          >
            Forgot password?
          </Link>
        </div>

        <p className="mt-3 text-center" style={{ color: "#bbb" }}>
          Don’t have an account?{" "}
          <Link to="/signup" className="fw-bold" style={{ color: "#FFB955" }}>
            Sign up here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
