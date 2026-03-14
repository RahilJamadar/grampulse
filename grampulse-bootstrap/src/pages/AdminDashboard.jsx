import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import DatePicker from "react-datepicker";
import { motion } from "framer-motion";
import { FiFileText, FiCheckCircle, FiClock, FiFilter, FiMap, FiCalendar } from "react-icons/fi";

// CSS Imports
import "leaflet/dist/leaflet.css";
import "react-datepicker/dist/react-datepicker.css";
import "../App.css";

function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const panchayatCode = localStorage.getItem("panchayatCode");
  
  const getBackendURL = () => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user || !panchayatCode) {
        toast.error("Unauthorized access");
        return;
      }

      const fetchReports = async () => {
        try {
          const res = await fetch(`${getBackendURL()}/api/reports?panchayatCode=${panchayatCode}`);
          const data = await res.json();
          setReports(data);
        } catch (err) {
          console.error("Error fetching reports:", err);
          toast.error("Failed to load reports");
        } finally {
          setLoading(false);
        }
      };
      fetchReports();
    });
    return () => unsubscribe();
  }, [panchayatCode]);

  // Heatmap Logic
  function HeatmapLayer({ points }) {
    const map = useMap();
    useEffect(() => {
      if (!points.length) return;
      const heatLayer = L.heatLayer(points, {
        radius: 35, blur: 15, maxZoom: 17,
        gradient: { 0.4: "#60a5fa", 0.6: "#fbbf24", 1.0: "#ef4444" },
      }).addTo(map);
      return () => { map.removeLayer(heatLayer); };
    }, [points, map]);
    return null;
  }

  const resolved = reports.filter((r) => r.status === "Resolved").length;
  const pending = reports.filter((r) => r.status !== "Resolved").length;

  const filteredReports = reports.filter((r) => {
    const matchStatus = statusFilter === "All" || r.status === statusFilter;
    const matchCategory = categoryFilter === "All" || r.category === categoryFilter;
    const matchDate = (() => {
      if (!startDate && !endDate) return true;
      const created = new Date(r.createdAt);
      if (startDate && created < startDate) return false;
      if (endDate && created > endDate) return false;
      return true;
    })();
    return matchStatus && matchCategory && matchDate;
  });

  const uniqueCategories = ["All", ...new Set(reports.map((r) => r.category).filter(Boolean))];

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <AdminNavbar />

      <main className="flex-grow-1 p-4 container-fluid px-lg-5">
        {/* Header Section */}
        <header className="mb-5 d-md-flex justify-content-between align-items-end">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="display-6 fw-bold text-white mb-2">Panchayat Analytics</h1>
            <p className="text-secondary mb-0">
              <span className="text-warning fw-semibold">Admin Terminal</span> • Monitoring jurisdiction: <span className="badge bg-dark border border-secondary">{panchayatCode}</span>
            </p>
          </motion.div>
          <div className="mt-3 mt-md-0">
            <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2">
              <span className="pulse-dot me-2"></span> System Live
            </span>
          </div>
        </header>

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-warning" role="status"></div>
          </div>
        ) : (
          <>
            {/* Quick Stats Grid */}
            <div className="row g-4 mb-5">
              {[
                { label: "Total Reports", val: reports.length, icon: <FiFileText />, color: "#6366F1" },
                { label: "Resolved", val: resolved, icon: <FiCheckCircle />, color: "#10B981" },
                { label: "Active Pending", val: pending, icon: <FiClock />, color: "#F59E0B" }
              ].map((stat, i) => (
                <div className="col-md-4" key={i}>
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="p-4 rounded-4 border border-secondary border-opacity-25 shadow-sm h-100"
                    style={{ backgroundColor: "#16191C" }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <div className="p-2 rounded-3" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                        {stat.icon}
                      </div>
                      <span className="x-small text-uppercase tracking-widest text-secondary fw-bold">Real-time</span>
                    </div>
                    <h2 className="display-5 fw-bold text-white mb-1">{stat.val}</h2>
                    <p className="text-secondary small mb-0">{stat.label}</p>
                  </motion.div>
                </div>
              ))}
            </div>

            {/* Advanced Filters */}
            <section className="p-4 rounded-4 mb-5 border border-secondary border-opacity-10" style={{ backgroundColor: "#111315" }}>
              <div className="d-flex align-items-center gap-2 mb-4 text-warning">
                <FiFilter /> <span className="small fw-bold text-uppercase tracking-wider">Operational Filters</span>
              </div>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="x-small text-secondary fw-bold mb-2">STATUS</label>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select bg-dark text-white border-secondary border-opacity-25 py-2">
                    <option value="All">All Statuses</option>
                    <option value="Submitted">Submitted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="x-small text-secondary fw-bold mb-2">CATEGORY</label>
                  <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="form-select bg-dark text-white border-secondary border-opacity-25 py-2">
                    {uniqueCategories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="x-small text-secondary fw-bold mb-2">DATE RANGE</label>
                  <div className="d-flex gap-2">
                    <div className="flex-grow-1 position-relative">
                      <FiCalendar className="position-absolute top-50 translate-middle-y ms-2 text-secondary" style={{ zIndex: 5 }} />
                      <DatePicker selected={startDate} onChange={(date) => setStartDate(date)} className="form-control bg-dark text-white border-secondary border-opacity-25 ps-5 py-2 w-100" placeholderText="Start Date" />
                    </div>
                    <div className="flex-grow-1 position-relative">
                      <FiCalendar className="position-absolute top-50 translate-middle-y ms-2 text-secondary" style={{ zIndex: 5 }} />
                      <DatePicker selected={endDate} onChange={(date) => setEndDate(date)} className="form-control bg-dark text-white border-secondary border-opacity-25 ps-5 py-2 w-100" placeholderText="End Date" />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Map Section */}
            <section className="mb-5">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <h5 className="fw-bold mb-0 text-white"><FiMap className="me-2 text-warning" /> Geospatial Impact Map</h5>
                <span className="x-small text-secondary">Showing {filteredReports.length} results</span>
              </div>
              <div className="rounded-4 overflow-hidden border border-secondary border-opacity-25 shadow-lg" style={{ height: "600px" }}>
                <MapContainer center={[15.3, 74.1]} zoom={11} className="h-100 w-100">
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                  <HeatmapLayer points={filteredReports.filter((r) => r.location?.lat).map((r) => [r.location.lat, r.location.lng, 0.5])} />
                  {filteredReports.filter(r => r.location?.lat).map((r, i) => (
                    <Marker key={i} position={[r.location.lat, r.location.lng]} icon={L.divIcon({ className: 'custom-marker', html: `<div style="background-color: ${r.status === 'Resolved' ? '#10B981' : '#F59E0B'}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white;"></div>` })}>
                      <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                        <div className="p-2">
                          <strong className="d-block mb-1">{r.title}</strong>
                          <span className="badge bg-dark">{r.category}</span>
                        </div>
                      </Tooltip>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </section>
          </>
        )}
      </main>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .tracking-widest { letter-spacing: 0.15em; }
        .pulse-dot { width: 8px; height: 8px; background: #10B981; border-radius: 50%; display: inline-block; animation: pulse 2s infinite; }
        @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); } 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); } }
        .leaflet-container { z-index: 1 !important; }
        .form-select, .form-control { border-radius: 8px; font-size: 0.9rem; }
        .form-select:focus, .form-control:focus { background-color: #000 !important; border-color: #fbbf24 !important; box-shadow: none !important; }
      `}</style>
    </div>
  );
}

export default AdminDashboard;