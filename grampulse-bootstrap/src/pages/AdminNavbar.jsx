import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";
import { signOut } from "firebase/auth";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { 
  FiGrid, 
  FiFileText, 
  FiUsers, 
  FiBarChart2, 
  FiUserPlus, 
  FiSettings, 
  FiLogOut,
  FiActivity
} from "react-icons/fi";

function AdminNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Session ended successfully");
      navigate("/admin/login");
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Logout failed");
    }
  };

  const navItem = (path, label, Icon) => {
    const isActive = location.pathname === path;
    return (
      <Link
        to={path}
        className={`nav-link d-flex align-items-center gap-2 px-3 py-2 rounded-3 transition-all ${
          isActive
            ? "text-warning bg-warning bg-opacity-10 fw-bold"
            : "text-secondary"
        }`}
        onClick={() => setIsOpen(false)}
        style={{ fontSize: "0.9rem" }}
      >
        <Icon size={18} className={isActive ? "text-warning" : "text-secondary"} />
        <span>{label}</span>
        {isActive && (
          <motion.div 
            layoutId="activeNav" 
            className="position-absolute start-0 bg-warning" 
            style={{ width: '3px', height: '20px', borderRadius: '0 4px 4px 0' }}
          />
        )}
      </Link>
    );
  };

  return (
    <nav
      className="navbar navbar-expand-lg border-bottom border-secondary border-opacity-10 py-3"
      style={{
        backgroundColor: "#0F1113",
        zIndex: 1040,
        position: "sticky",
        top: 0
      }}
    >
      <div className="container-fluid px-lg-4">
        {/* Brand Logo */}
        <Link
          to="/admin/dashboard"
          className="navbar-brand d-flex align-items-center gap-2"
        >
          <div className="p-2 rounded bg-warning d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
            <FiActivity size={18} color="#000" />
          </div>
          <span className="fw-bold fs-5 text-white tracking-tight">GramPulse</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Links */}
        <div className={`collapse navbar-collapse ${isOpen ? "show" : ""}`}>
          <div className="navbar-nav mx-auto gap-lg-2 mt-3 mt-lg-0">
            {navItem("/admin/dashboard", "Overview", FiGrid)}
            {navItem("/admin/reports", "Reports", FiFileText)}
            {navItem("/admin/officers", "Personnel", FiUsers)}
            {navItem("/admin/analytics", "Insights", FiBarChart2)}
            {navItem("/admin/invite", "Provision", FiUserPlus)}
            {navItem("/admin/settings", "Security", FiSettings)}
          </div>

          <div className="d-flex align-items-center mt-3 mt-lg-0 border-top border-lg-0 border-secondary border-opacity-10 pt-3 pt-lg-0">
            <button
              onClick={handleLogout}
              className="btn btn-link text-secondary text-decoration-none d-flex align-items-center gap-2 small fw-bold hover-white"
            >
              <FiLogOut /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .tracking-tight { letter-spacing: -0.5px; }
        .transition-all { transition: all 0.2s ease-in-out; }
        .hover-white:hover { color: #fff !important; }
        .nav-link:hover { color: #fff !important; background-color: rgba(255,255,255,0.03); }
        @media (max-width: 991px) {
          .navbar-collapse {
            background: #16191C;
            padding: 1rem;
            border-radius: 12px;
            margin-top: 1rem;
            border: 1px solid rgba(255,255,255,0.05);
          }
        }
      `}</style>
    </nav>
  );
}

export default AdminNavbar;