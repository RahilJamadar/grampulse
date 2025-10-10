import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";
import "../App.css";

import "react-datepicker/dist/react-datepicker.css";

import {
  MapContainer,
  TileLayer,
  Marker,
  Tooltip,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet.heat";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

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
          const res = await fetch(
            `${getBackendURL()}/api/reports?panchayatCode=${panchayatCode}`
          );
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

  const resolved = reports.filter((r) => r.status === "Resolved").length;
  const pending = reports.filter((r) => r.status !== "Resolved").length;

  const filteredReports = reports.filter((r) => {
    const matchStatus =
      statusFilter === "All" || r.status === statusFilter;

    const matchCategory =
      categoryFilter === "All" || r.category === categoryFilter;

    const matchDate = (() => {
      if (!startDate && !endDate) return true;
      const created = new Date(r.createdAt);
      if (startDate && created < startDate) return false;
      if (endDate && created > endDate) return false;
      return true;
    })();

    return matchStatus && matchCategory && matchDate;
  });

  function HeatmapLayer({ points }) {
    const map = useMap();

    useEffect(() => {
      if (!points.length) return;

      const heatLayer = L.heatLayer(points, {
        radius: 40,
        blur: 25,
        maxZoom: 17,
        gradient: {
          0.2: "#ffcccc",
          0.4: "#ff6666",
          0.6: "#ff3333",
          0.8: "#cc0000",
          1.0: "#990000",
        },
      }).addTo(map);

      return () => {
        map.removeLayer(heatLayer);
      };
    }, [points, map]);

    return null;
  }

  function MarkerLayer({ reports }) {
    return (
      <>
        {reports
          .filter((r) => r.location?.lat && r.location?.lng)
          .map((r, i) => (
            <Marker
              key={i}
              position={[r.location.lat, r.location.lng]}
              icon={L.icon({
                iconUrl:
                  "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowUrl:
                  "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
              })}
            >
              <Tooltip
                direction="top"
                offset={[0, -20]}
                opacity={0.95}
                permanent={false}
                className="custom-tooltip"
              >
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "#fff",
                    backgroundColor: "#333",
                    padding: "4px 8px",
                    borderRadius: "4px",
                  }}
                >
                  <strong>{r.title}</strong>
                  <br />
                  <span style={{ fontSize: "0.75rem", color: "#ccc" }}>
                    {r.status}
                  </span>
                </div>
              </Tooltip>
            </Marker>
          ))}
      </>
    );
  }

  const uniqueCategories = [
    "All",
    ...new Set(reports.map((r) => r.category).filter(Boolean)),
  ];

  return (
    <div
      className=""
      style={{
        backgroundColor: "#1f1f1f",
        color: "#f0f0f0",
        minHeight: "100vh",
      }}
    >
      <AdminNavbar />
      <div className="flex-grow-1 p-4">
        <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>
          🏛️ Panchayat Dashboard
        </h2>

        <p className="mb-4" style={{ color: "#ccc" }}>
          Welcome, Admin of <strong>{panchayatCode}</strong>. Monitor civic
          reports, assign officers, and track impact.
        </p>

        {loading ? (
          <p className="text-white">Loading reports...</p>
        ) : (
          <>
            <div className="row g-4 mb-4">
              <div className="col-md-4">
                <div
                  className="p-3 rounded shadow"
                  style={{ backgroundColor: "#2a2a2a" }}
                >
                  <h5 style={{ color: "#5D743c" }}>📮 Total Reports</h5>
                  <h3>{reports.length}</h3>
                </div>
              </div>
              <div className="col-md-4">
                <div
                  className="p-3 rounded shadow"
                  style={{ backgroundColor: "#2a2a2a" }}
                >
                  <h5 style={{ color: "#4CAF50" }}>✅ Resolved</h5>
                  <h3>{resolved}</h3>
                </div>
              </div>
              <div className="col-md-4">
                <div
                  className="p-3 rounded shadow"
                  style={{ backgroundColor: "#2a2a2a" }}
                >
                  <h5 style={{ color: "#FF6B6B" }}>⏳ Pending</h5>
                  <h3>{pending}</h3>
                </div>
              </div>
            </div>

            <div
              className="d-flex flex-wrap gap-4 align-items-center mb-4"
              style={{ position: "relative", zIndex: 2 }}
            >
              <div>
                <label className="me-2">Status:</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="form-select form-select-sm bg-dark text-light"
                  style={{ width: "150px" }}
                >
                  <option value="All">All</option>
                  <option value="Submitted">Submitted</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="me-2">Category:</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="form-select form-select-sm bg-dark text-light"
                  style={{ width: "150px" }}
                >
                  {uniqueCategories.map((cat, i) => (
                    <option key={i} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="me-2">Start Date:</label>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  className="form-control bg-dark text-light"
                  placeholderText="Select start date"
                  dateFormat="yyyy-MM-dd"
                />
              </div>

              <div>
                <label className="me-2">End Date:</label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  className="form-control bg-dark text-light"
                  placeholderText="Select end date"
                  dateFormat="yyyy-MM-dd"
                />
              </div>
            </div>

            <div>
              <h5 className="mb-3" style={{ color: "#FFB955" }}>
                🔥 Report Heatmap + 📍 Markers
              </h5>
              <div
                style={{
                  height: "500px",
                  borderRadius: "8px",
                  overflow: "visible",
                  position: "relative",
                  zIndex: 1,

                }}
              >
                <MapContainer
                  center={[15.3, 74.1]}
                  zoom={12}
                  scrollWheelZoom={false}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                  />
                  <HeatmapLayer
                    points={filteredReports
                      .filter((r) => r.location?.lat && r.location?.lng)
                      .map((r) => [r.location.lat, r.location.lng])}
                  />
                  <MarkerLayer reports={filteredReports} />
                </MapContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;