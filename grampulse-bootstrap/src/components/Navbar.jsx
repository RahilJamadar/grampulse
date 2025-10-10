import { auth } from "../services/firebase";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Navbar() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleLogout = async () => {
    await auth.signOut();
    toast.info("Logged out");
    navigate("/");
  };

  return (
    <nav
      className="navbar navbar-expand-lg px-4 py-2"
      style={{
        backgroundColor: "#1f1f1f",
        borderBottom: "1px solid #333",
        color: "#f0f0f0",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <Link
        to="/dashboard"
        className="navbar-brand fw-bold"
        style={{
          color: "#5D743c",
          fontSize: "1.4rem",
          letterSpacing: "0.5px",
        }}
      >
        GramPuls
      </Link>

      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarContent"
        aria-controls="navbarContent"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarContent">
        <ul className="navbar-nav ms-auto mb-2 mb-lg-0 d-flex align-items-center gap-3">
          <li className="nav-item">
            <Link
              to="/dashboard"
              className="nav-link"
              style={{
                color: "#FFB955",
                fontWeight: "500",
                transition: "color 0.2s ease",
              }}
            >
              Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/report"
              className="nav-link"
              style={{
                color: "#FFB955",
                fontWeight: "500",
                transition: "color 0.2s ease",
              }}
            >
              Report Issue
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/my-reports"
              className="nav-link"
              style={{
                color: "#FFB955",
                fontWeight: "500",
                transition: "color 0.2s ease",
              }}
            >
              My Reports
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/analytics"
              className="nav-link"
              style={{
                color: "#FFB955",
                fontWeight: "500",
                transition: "color 0.2s ease",
              }}
            >
              Analytics
            </Link>
          </li>

          {user && (
            <li className="nav-item dropdown">
              <button
                className="btn rounded-circle dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                style={{
                  width: "42px",
                  height: "42px",
                  backgroundColor: "#2a2a2a",
                  color: "#FFB955",
                  fontWeight: "bold",
                  border: "1px solid #444",
                  fontSize: "1rem",
                }}
              >
                {user.email[0].toUpperCase()}
              </button>
              <ul
                className="dropdown-menu dropdown-menu-end"
                style={{
                  backgroundColor: "#2a2a2a",
                  border: "1px solid #444",
                  color: "#f0f0f0",
                  minWidth: "200px",
                  fontSize: "0.9rem",
                }}
              >
                <li className="dropdown-header text-light fw-semibold px-3">
                  Signed in as<br />
                  <span className="text-white">{user.email}</span>
                </li>
                <li><hr style={{ backgroundColor: "white" }} className="dropdown-divider" /></li>
                <li>
                  <button
                    className="dropdown-item text-light"
                    style={{
                      backgroundColor: "transparent",
                      padding: "8px 16px",
                    }}
                    onClick={() => navigate("/profile")}
                  >
                    View Profile
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item text-light"
                    style={{
                      backgroundColor: "transparent",
                      padding: "8px 16px",
                    }}
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;