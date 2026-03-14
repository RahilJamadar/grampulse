import { auth } from "../services/firebase";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiGrid, FiPlusSquare, FiFileText, FiBarChart2, FiUser, FiLogOut, FiActivity, FiChevronDown } from "react-icons/fi";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = auth.currentUser;

  const handleLogout = async () => {
    try {
      await auth.signOut();
      toast.success("Logged out safely");
      navigate("/");
    } catch (err) {
      toast.error("Logout failed");
    }
  };

  const navItem = (path, label, Icon) => {
    const isActive = location.pathname === path;
    return (
      <li className="nav-item">
        <Link
          to={path}
          className={`nav-link d-flex align-items-center gap-2 px-3 py-2 rounded-3 transition-all ${
            isActive ? "text-warning fw-bold bg-warning bg-opacity-10" : "text-secondary"
          }`}
          style={{ fontSize: "0.9rem" }}
        >
          <Icon size={18} className={isActive ? "text-warning" : "text-secondary"} />
          <span>{label}</span>
        </Link>
      </li>
    );
  };

  return (
    <nav
      className="navbar navbar-expand-lg border-bottom border-secondary border-opacity-10 py-3"
      style={{
        backgroundColor: "#0F1113",
        zIndex: 1040,
        position: "sticky",
        top: 0,
        backdropFilter: "blur(10px)"
      }}
    >
      <div className="container-fluid px-lg-4">
        {/* Brand */}
        <Link to="/dashboard" className="navbar-brand d-flex align-items-center gap-2">
          <div className="p-2 rounded bg-warning d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
            <FiActivity size={18} color="#000" />
          </div>
          <span className="fw-bold fs-5 text-white tracking-tighter">GramPulse</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon" style={{ filter: 'invert(1)' }}></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav mx-auto gap-1 mt-3 mt-lg-0">
            {navItem("/dashboard", "Impact", FiGrid)}
            {navItem("/report", "New Report", FiPlusSquare)}
            {navItem("/my-reports", "History", FiFileText)}
            {navItem("/analytics", "Insights", FiBarChart2)}
          </ul>

          {user && (
            <div className="navbar-nav ms-auto">
              <div className="dropdown mt-3 mt-lg-0">
                <button
                  className="btn d-flex align-items-center gap-2 p-1 pe-3 rounded-pill border border-secondary border-opacity-25 hover-bg-dark transition-all"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  style={{ backgroundColor: "rgba(255,255,255,0.02)" }}
                >
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.email}&backgroundColor=fbbf24&fontSize=40`}
                    alt="User"
                    className="rounded-circle"
                    style={{ width: "32px", height: "32px" }}
                  />
                  <span className="text-white small fw-medium d-none d-md-block">My Account</span>
                  <FiChevronDown size={14} className="text-secondary" />
                </button>
                <ul className="dropdown-menu dropdown-menu-end p-2 mt-2 border-secondary border-opacity-25 shadow-xl" 
                    style={{ backgroundColor: "#16191C", minWidth: "220px", borderRadius: "12px" }}>
                  <li className="px-3 py-2 mb-2 border-bottom border-secondary border-opacity-10">
                    <p className="text-secondary x-small fw-bold uppercase tracking-widest mb-1">Identity</p>
                    <p className="text-white small mb-0 text-truncate">{user.email}</p>
                  </li>
                  <li>
                    <button className="dropdown-item d-flex align-items-center gap-3 py-2 rounded-2 text-secondary hover-white" onClick={() => navigate("/profile")}>
                      <FiUser size={16} /> View Profile
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item d-flex align-items-center gap-3 py-2 rounded-2 text-danger hover-bg-danger-soft" onClick={handleLogout}>
                      <FiLogOut size={16} /> Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.12em; }
        .tracking-tighter { letter-spacing: -0.05em; }
        .transition-all { transition: all 0.2s ease-in-out; }
        .hover-bg-dark:hover { background-color: rgba(255,255,255,0.08) !important; }
        .dropdown-item:hover { background-color: rgba(255,255,255,0.05) !important; color: #fff !important; }
        .hover-bg-danger-soft:hover { background-color: rgba(239, 68, 68, 0.1) !important; color: #ef4444 !important; }
        @media (max-width: 991px) {
          .navbar-collapse {
            background: #111315;
            padding: 1.5rem;
            border-radius: 16px;
            margin-top: 1rem;
            border: 1px solid rgba(255,255,255,0.05);
          }
        }
      `}</style>
    </nav>
  );
}

export default Navbar;