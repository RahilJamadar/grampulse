import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function AdminReports() {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addressMap, setAddressMap] = useState({});
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);

  const panchayatCode = localStorage.getItem("panchayatCode");
  const getBackendURL = () => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  };

  useEffect(() => {
    if (!auth.currentUser || !panchayatCode) return;

    const fetchReports = async () => {
      try {
        const res = await fetch(`${getBackendURL()}/api/reports?panchayatCode=${panchayatCode}`);
        const data = await res.json();
        setReports(data);

        const addressPromises = data.map(async (r) => {
          if (r.location?.lat && r.location?.lng) {
            const key = `${r.location.lat},${r.location.lng}`;
            const address = await getAddressFromCoords(r.location.lat, r.location.lng);
            return { key, address };
          }
          return null;
        });

        const resolvedAddresses = await Promise.all(addressPromises);
        const addressObj = {};
        resolvedAddresses.forEach((item) => {
          if (item) addressObj[item.key] = item.address;
        });
        setAddressMap(addressObj);
      } catch (err) {
        console.error("Error fetching reports:", err);
        toast.error("Failed to load reports");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [panchayatCode]);

  useEffect(() => {
    const filtered = reports.filter((r) => {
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
    setFilteredReports(filtered);
  }, [reports, statusFilter, categoryFilter, startDate, endDate]);

  const getAddressFromCoords = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      return data.display_name || `${lat}, ${lng}`;
    } catch (err) {
      console.error("Reverse geocoding failed:", err);
      return `${lat}, ${lng}`;
    }
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      const res = await fetch(`${getBackendURL()}/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const updatedReport = await res.json();

      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? updatedReport : r))
      );

      if (selectedReport?._id === reportId) {
        setSelectedReport(updatedReport);
      }

      toast.success("✅ Status updated");
    } catch (err) {
      console.error("Status update error:", err);
      toast.error("Failed to update status");
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const uniqueCategories = ["All", ...new Set(reports.map((r) => r.category).filter(Boolean))];

  return (
    <div style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}>
      <AdminNavbar />
      <div className="flex-grow-1 p-4">
        <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>📁 Manage Reports</h2>

        <div className="d-flex flex-wrap gap-4 align-items-center mb-4">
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
                <option key={i} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="me-2">Start Date:</label>
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date)}
              className="form-control bg-dark text-light"
              placeholderText="Start date"
              dateFormat="yyyy-MM-dd"
            />
          </div>

          <div>
            <label className="me-2">End Date:</label>
            <DatePicker
              selected={endDate}
              onChange={(date) => setEndDate(date)}
              className="form-control bg-dark text-light"
              placeholderText="End date"
              dateFormat="yyyy-MM-dd"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-white">Loading reports...</p>
        ) : filteredReports.length === 0 ? (
          <p className="text-white">No matching reports found.</p>
        ) : (
          <div className="row g-4">
            {filteredReports.map((r) => (
              <div key={r._id} className="col-md-4">
                <div className="card bg-dark text-light h-100 border-secondary">
                  {r.imageUrl && (
                    <img
                      src={r.imageUrl}
                      alt={r.title}
                      className="card-img-top"
                      style={{ maxHeight: "200px", objectFit: "cover" }}
                    />
                  )}
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{r.title}</h5>
                    <p className="card-text"><strong>Status:</strong> {r.status}</p>
                    {r.assignedTo ? (
                      <p className="card-text"><strong>Officer:</strong> {r.assignedTo.name}</p>
                    ) : (
                      <p className="card-text text-white">Unassigned</p>
                    )}
                    <button className="btn btn-warning mt-auto" onClick={() => setSelectedReport(r)}>
                      Show Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedReport && (
          <div style={{ zIndex: 1001 }} className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex justify-content-center align-items-center">
            <div className="bg-black p-4 rounded position-relative" style={{ width: "600px", maxHeight: "90vh", overflowY: "auto" }}>
              <button
                className="btn-close position-absolute top-0 end-0 m-3"
                onClick={() => setSelectedReport(null)}
                aria-label="Close"
                style={{ filter: "invert(1)" }}
              ></button>

              <h4 className="text-warning mb-3">{selectedReport.title}</h4>
              {selectedReport.imageUrl && (
                <img
                  src={selectedReport.imageUrl}
                  alt="Report"
                  className="img-fluid mb-3 rounded"
                />
              )}
              <p><strong>Status:</strong> {selectedReport.status}</p>
              <p><strong>Category:</strong> {selectedReport.category}</p>
              <p><strong>Description:</strong> {selectedReport.description}</p>
              <p><strong>Location:</strong> {addressMap[`${selectedReport.location?.lat},${selectedReport.location?.lng}`] || "—"}</p>
              <p><strong>Date:</strong> {formatDate(selectedReport.createdAt)}</p>

              {selectedReport.assignedTo ? (
                <>
                  <p><strong>Officer Name:</strong> {selectedReport.assignedTo.name}</p>
                  <p><strong>Email:</strong> {selectedReport.assignedTo.email}</p>
                  <p><strong>Role:</strong> {selectedReport.assignedTo.role}</p>
                </>
              ) : (
                <p className="text-white">No officer assigned</p>
              )}

              <div className="mt-3">
                <label className="form-label text-light">Update Status:</label>
                <select
                  className="form-select bg-dark text-light border-secondary"
                  value={selectedReport.status}
                  onChange={async (e) => {
                    const newStatus = e.target.value;
                    await handleStatusChange(selectedReport._id, newStatus);
                    setSelectedReport((prev) => ({ ...prev, status: newStatus }));
                  }}
                >
                  <option value="Submitted">Submitted</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

}

export default AdminReports;