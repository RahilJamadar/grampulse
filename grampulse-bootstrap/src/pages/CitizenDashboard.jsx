import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";
import Navbar from "../components/Navbar";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

function CitizenDashboard() {
  const navigate = useNavigate();
  // const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      if (!currentUser) {
        navigate("/");
      } else {
        // setUser(currentUser);
        fetchReports(currentUser.uid);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const fetchReports = async (uid) => {
    try {
      const getBackendURL = () => {
        const host = window.location.hostname;
        return `http://${host}:5000`;
      };
      const res = await fetch(`${getBackendURL()}/api/reports?uid=${uid}`);
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;

  const earnedBadges = [];
  if (resolvedCount >= 5) {
    earnedBadges.push({
      title: "Clean Streets Champion",
      description: "Resolved 5+ civic issues",
      color: "#4CAF50",
      icon: "🧹",
    });
  }
  if (reports.length >= 10) {
    earnedBadges.push({
      title: "Civic Contributor",
      description: "Submitted 10+ reports",
      color: "#FFB955",
      icon: "📮",
    });
  }
  if (reports.length >= 1 && resolvedCount === 0) {
    earnedBadges.push({
      title: "First Responder",
      description: "Submitted your first report",
      color: "#2196F3",
      icon: "🚀",
    });
  }

  const markerIcon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [0, -25],
  });

  return (
    <>
      <Navbar />
      <div
        className="container py-5"
        style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}
      >
        <h2 className="mb-3 fw-bold" style={{ color: "#FFB955" }}>
          Welcome to GramPuls
        </h2>
        <p className="mb-4" style={{ color: "#ccc", fontSize: "1.1rem" }}>
          Empower your Panchayat by reporting local issues, tracking civic impact, and contributing to a cleaner, safer community.
        </p>

        <button
          className="btn mb-4"
          style={{ backgroundColor: "#5D743c", color: "#fff" }}
          onClick={() => navigate("/report")}
        >
          📝 Submit a Civic Report
        </button>


        <div className="mb-4">
          <h4 className="fw-bold mb-3" style={{ color: "#5D743c" }}>🗺️ Your Report Map</h4>
          {loading ? (
            <p className="text-white">Loading map...</p>
          ) : reports.length === 0 ? (
            <p className="text-white">No reports submitted yet.</p>
          ) : (
            <MapContainer
              center={[15.3, 74.1]}
              zoom={12}
              style={{ height: "400px", width: "100%", borderRadius: "8px" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap contributors"
              />
              {reports
                .filter((r) => r.location?.lat && r.location?.lng)
                .map((r) => (
                  <Marker
                    key={r._id}
                    position={[r.location.lat, r.location.lng]}
                    icon={markerIcon}
                  >
                    <Popup>
                      <strong>{r.title}</strong><br />
                      {r.category} — {r.status}
                    </Popup>
                  </Marker>
                ))}
            </MapContainer>
          )}
        </div>
      </div>
    </>
  );
}

export default CitizenDashboard;