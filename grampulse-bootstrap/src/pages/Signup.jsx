import { useState } from "react";
import { auth, db } from "../services/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Signup() {
  const [name, setName] = useState(""); // ✅ New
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

      // ✅ Update Firebase Auth profile
      await updateProfile(user, {
        displayName: name,
      });

      // ✅ Store user profile in Firestore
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
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0" }}
    >
      <div
        className="card p-4 shadow"
        style={{ backgroundColor: "#2a2a2a", maxWidth: "400px", width: "100%" }}
      >
        <h3 className="text-center mb-3" style={{ color: "#5D743C" }}>
          GramPuls
        </h3>
        <p className="text-center text-white mb-4" style={{ color: "#8fa88a" }}>
          Create your account
        </p>

        <form onSubmit={handleSignup}>
          <div className="mb-3">
            <label htmlFor="signupName" className="form-label" style={{ color: "#a3b78c" }}>
              Full Name
            </label>
            <input
              type="text"
              className="form-control bg-dark text-light border-secondary"
              id="signupName"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="signupEmail" className="form-label" style={{ color: "#a3b78c" }}>
              Email
            </label>
            <input
              type="email"
              className="form-control bg-dark text-light border-secondary"
              id="signupEmail"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="signupPassword" className="form-label" style={{ color: "#a3b78c" }}>
              Password
            </label>
            <input
              type="password"
              className="form-control bg-dark text-light border-secondary"
              id="signupPassword"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn"
            style={{ backgroundColor: "#5D743C", color: "#f0f0f0" }}
            disabled={loading}
          >
            {loading ? "Signing up..." : "Create Account"}
          </button>
        </form>

        <p className="mt-3 text-center" style={{ color: "#8fa88a" }}>
          Already have an account?{" "}
          <Link to="/login" className="fw-bold" style={{ color: "#5D743C" }}>
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
