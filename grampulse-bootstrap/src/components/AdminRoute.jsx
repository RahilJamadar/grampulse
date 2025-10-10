import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth } from "../services/firebase";

function AdminRoute({ children }) {
  const [authorized, setAuthorized] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const user = auth.currentUser;
      const panchayatCode = localStorage.getItem("panchayatCode");

      if (user && panchayatCode) {
        setAuthorized(true);
      } else {
        setAuthorized(false);
      }
    };

    checkAuth();
  }, []);

  if (authorized === null) {
    return <p className="text-white text-center mt-5">Checking access...</p>;
  }

  return authorized ? children : <Navigate to="/admin/login" replace />;
}

export default AdminRoute;