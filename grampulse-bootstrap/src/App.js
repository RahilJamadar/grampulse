import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Context
import { AuthProvider } from "./context/AuthContext";

// Shared Pages
import LandingPage from "./pages/LandingPage"; // ✅ NEW

// Citizen Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import CitizenDashboard from "./pages/CitizenDashboard";
import ReportPage from "./pages/ReportPage";
import MyReports from "./pages/MyReports";
import UserProfile from "./pages/UserProfile";
import CitizenAnalytics from "./pages/CitizenAnalytics";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminReports from "./pages/AdminReports";
import AdminOfficers from "./pages/AdminOfficers";
import AdminAnalytics from "./pages/AdminAnalytics";
import InviteAdmin from "./pages/InviteAdmin";
import AdminSettings from "./pages/AdminSettings";

// Route Protection
import PrivateRoute from "./routes/PrivateRoute";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div
          style={{
            backgroundColor: "#1f1f1f",
            color: "#f0f0f0",
            minHeight: "100vh",
          }}
        >
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Citizen Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<CitizenDashboard />} />
            <Route path="/report" element={<ReportPage />} />
            <Route path="/my-reports" element={<MyReports />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/analytics" element={<CitizenAnalytics />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <PrivateRoute>
                  <AdminReports />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/officers"
              element={
                <PrivateRoute>
                  <AdminOfficers />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <PrivateRoute>
                  <AdminAnalytics />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/invite"
              element={
                <PrivateRoute>
                  <InviteAdmin />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <PrivateRoute>
                  <AdminSettings />
                </PrivateRoute>
              }
            />
          </Routes>

          <ToastContainer
            position="top-right"
            autoClose={1500}
            theme="dark"
            toastStyle={{ backgroundColor: "#2a2a2a", color: "#f0f0f0" }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;