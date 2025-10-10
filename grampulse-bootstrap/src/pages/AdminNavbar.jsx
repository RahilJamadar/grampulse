import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";
import { signOut } from "firebase/auth";
import { toast } from "react-toastify";

function AdminNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully");
      navigate("/admin/login");
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Logout failed");
    }
  };

  const navItem = (path, label, icon) => (
    <Link
      to={path}
      className={`nav-link px-3 py-2 rounded ${
        location.pathname === path
          ? "bg-warning text-dark fw-bold"
          : "text-light"
      }`}
      onClick={() => setIsOpen(false)}
      style={{
        transition: "background-color 0.2s ease",
        marginRight: "0.5rem",
      }}
    >
      <span style={{ fontSize: "1.1rem" }}>{icon}</span>{" "}
      <span className="ms-1">{label}</span>
    </Link>
  );

  return (
    <nav
      className="navbar navbar-expand-md navbar-dark shadow-sm"
      style={{
        backgroundColor: "#1f1f1f",
        borderBottom: "1px solid #333",
        padding: "0.5rem 1rem",
        zIndex: 1,
      }}
    >
      <div className="container-fluid">
        {/* Brand */}
        <Link
          to="/admin/dashboard"
          className="navbar-brand fw-bold"
          style={{ color: "#FFB955" }}
        >
          🏛️ Admin Panel
        </Link>

        {/* Hamburger Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Collapsible Nav */}
        <div className={`collapse navbar-collapse ${isOpen ? "show" : ""}`}>
          <div className="navbar-nav ms-auto text-center text-md-start">
            {navItem("/admin/dashboard", "Dashboard", "📊")}
            {navItem("/admin/reports", "Reports", "📁")}
            {navItem("/admin/officers", "Officers", "🧑‍💼")}
            {navItem("/admin/analytics", "Analytics", "📈")}
            {navItem("/admin/invite", "Add Admin", "📨")}
            {navItem("/admin/settings", "Settings", "⚙️")}
            <button
              onClick={handleLogout}
              className="btn btn-outline-warning ms-md-3 mt-2 mt-md-0"
            >
              🔓 Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AdminNavbar;