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
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card shadow p-4" style={{ maxWidth: "400px", width: "100%" }}>
        <h3 className="text-center mb-3" style={{ color: "#5D743c" }}>GramPuls</h3>
        <p className="text-center text-muted mb-4">Create your account</p>

        <form onSubmit={handleSignup}>
          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="signupName"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <label htmlFor="signupName">Full Name</label>
          </div>

          <div className="form-floating mb-3">
            <input
              type="email"
              className="form-control"
              id="signupEmail"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="signupEmail">Email</label>
          </div>

          <div className="form-floating mb-3">
            <input
              type="password"
              className="form-control"
              id="signupPassword"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <label htmlFor="signupPassword">Password</label>
          </div>

          <button
            type="submit"
            className="btn w-100"
            style={{ backgroundColor: "#FFB955", color: "#1f4e4b" }}
            disabled={loading}
          >
            {loading ? "Signing up..." : "Create Account"}
          </button>
        </form>

        <p className="mt-3 text-center text-muted">
          Already have an account?{" "}
          <Link to="/login" className="fw-bold" style={{ color: "#FFB955" }}>
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;