import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";

function AdminRoute({ children }) {
  const [authorized, setAuthorized] = useState(null);

  useEffect(() => {
    // onAuthStateChanged is the most reliable way to check for a session
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const panchayatCode = localStorage.getItem("panchayatCode");

      if (user && panchayatCode) {
        setAuthorized(true);
      } else {
        setAuthorized(false);
      }
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  // Professional Loading State (matches your new theme)
  if (authorized === null) {
    return (
      <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-dark">
        <div className="spinner-border text-warning mb-3" role="status"></div>
        <p className="text-secondary small text-uppercase tracking-widest">Verifying Authority...</p>
      </div>
    );
  }

  return authorized ? children : <Navigate to="/admin/login" replace />;
}

export default AdminRoute;