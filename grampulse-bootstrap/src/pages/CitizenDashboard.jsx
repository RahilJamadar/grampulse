import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";
import Navbar from "../components/Navbar";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { motion } from "framer-motion";
import { FiPlus, FiAward, FiCheckCircle, FiClock, FiActivity } from "react-icons/fi";

function CitizenDashboard() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const getBackendURL = useCallback(() => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }, []);

  const fetchReports = useCallback(async (uid) => {
    setLoading(true); // Ensure loading starts
    try {
      const res = await fetch(`${getBackendURL()}/api/reports?uid=${uid}`);
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false); // Used!
    }
  }, [getBackendURL]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      if (!currentUser) {
        navigate("/");
      } else {
        fetchReports(currentUser.uid);
      }
    });
    return () => unsubscribe();
  }, [navigate, fetchReports]);

  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;
  const pendingCount = reports.length - resolvedCount;

  const earnedBadges = [];
  if (resolvedCount >= 5) {
    earnedBadges.push({ title: "Clean Streets Hero", desc: "Resolved 5+ issues", color: "#10B981", icon: <FiCheckCircle /> });
  }
  if (reports.length >= 10) {
    earnedBadges.push({ title: "Civic Leader", desc: "10+ Reports submitted", color: "#F59E0B", icon: <FiAward /> });
  }
  if (reports.length >= 1) {
    earnedBadges.push({ title: "First Responder", desc: "Initiated civic action", color: "#3B82F6", icon: <FiActivity /> });
  }

  const markerIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  return (
    <div className="min-vh-100 pb-5" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      
      <main className="container py-5 mt-lg-2">
        {loading ? (
          <div className="d-flex flex-column justify-content-center align-items-center min-vh-50 py-5">
            <div className="spinner-border text-warning mb-3" role="status"></div>
            <p className="text-secondary small uppercase tracking-widest">Syncing with Panchayat Data...</p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {/* Header */}
            <header className="mb-5">
              <h1 className="display-5 fw-bold text-white mb-2">My Civic Impact</h1>
              <p className="text-secondary col-lg-8 lh-lg">
                Tracking your active reports and contributions to the community.
              </p>
            </header>

            {/* Stats Grid */}
            <div className="row g-4 mb-5">
              <div className="col-lg-4">
                <div className="p-4 rounded-4 shadow-sm h-100 border border-warning border-opacity-20 bg-warning" style={{ background: "linear-gradient(135deg, #FFB000 0%, #CC8E00 100%)" }}>
                  <h4 className="fw-bold text-black mb-3">Report an Issue</h4>
                  <p className="text-black small mb-4 opacity-75">Spotted something? Submit a report with a photo and GPS location.</p>
                  <button className="btn btn-dark w-100 py-3 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-2" onClick={() => navigate("/report")}>
                    <FiPlus /> New Report
                  </button>
                </div>
              </div>

              <div className="col-lg-8">
                <div className="row g-3 h-100">
                  <div className="col-sm-6">
                    <div className="p-4 rounded-4 bg-dark border border-secondary border-opacity-10 h-100">
                       <div className="text-success mb-3"><FiCheckCircle size={24} /></div>
                       <h2 className="display-6 fw-bold text-white mb-1">{resolvedCount}</h2>
                       <p className="text-secondary small mb-0 uppercase tracking-widest">Reports Resolved</p>
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="p-4 rounded-4 bg-dark border border-secondary border-opacity-10 h-100">
                       <div className="text-warning mb-3"><FiClock size={24} /></div>
                       <h2 className="display-6 fw-bold text-white mb-1">{pendingCount}</h2>
                       <p className="text-secondary small mb-0 uppercase tracking-widest">Active Reports</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Map & Badges */}
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="rounded-4 overflow-hidden border border-secondary border-opacity-25 shadow-lg" style={{ height: "450px" }}>
                  <MapContainer center={[15.3, 74.1]} zoom={11} className="h-100 w-100">
                    <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                    {reports.filter(r => r.location?.lat).map(r => (
                      <Marker key={r._id} position={[r.location.lat, r.location.lng]} icon={markerIcon}>
                        <Popup className="custom-popup">
                          <div className="p-2">
                            <strong className="d-block mb-1 text-white">{r.title}</strong>
                            <span className={`badge ${r.status === 'Resolved' ? 'bg-success' : 'bg-warning text-dark'}`}>{r.status}</span>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="p-4 rounded-4 bg-dark border border-secondary border-opacity-10 h-100">
                  <h5 className="fw-bold text-white mb-4 d-flex align-items-center gap-2"><FiAward className="text-warning" /> Badges</h5>
                  <div className="d-flex flex-column gap-3">
                    {earnedBadges.map((badge, i) => (
                      <div key={i} className="d-flex align-items-center gap-3 p-3 rounded-3 bg-black bg-opacity-30 border border-secondary border-opacity-10">
                        <div className="fs-3 d-flex" style={{ color: badge.color }}>{badge.icon}</div>
                        <div>
                          <div className="fw-bold text-white small">{badge.title}</div>
                          <div className="x-small text-secondary">{badge.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.15em; }
        .leaflet-container { z-index: 1 !important; border-radius: 16px; }
      `}</style>
    </div>
  );
}

export default CitizenDashboard;