import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";
import DatePicker from "react-datepicker";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FiCalendar, FiUser, FiMapPin, FiClock, FiChevronRight, 
  FiX, FiShield, FiMail, FiAlertTriangle, FiInfo, FiLayers 
} from "react-icons/fi";

import "react-datepicker/dist/react-datepicker.css";

function AdminReports() {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [officers, setOfficers] = useState([]);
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

    const fetchData = async () => {
      try {
        const reportsRes = await fetch(`${getBackendURL()}/api/reports?panchayatCode=${panchayatCode}`);
        const reportsData = await reportsRes.json();
        setReports(reportsData);

        const officersRes = await fetch(`${getBackendURL()}/api/officers?panchayatCode=${panchayatCode}`);
        const officersData = await officersRes.json();
        setOfficers(officersData);

        const addressPromises = reportsData.map(async (r) => {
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
        console.error("Error fetching data:", err);
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
      return `${lat}, ${lng}`;
    }
  };

  const handleUpdateReport = async (reportId, updateData) => {
    try {
      const res = await fetch(`${getBackendURL()}/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });
      const updatedReport = await res.json();
      
      setReports((prev) => prev.map((r) => (r._id === reportId ? updatedReport : r)));
      if (selectedReport?._id === reportId) setSelectedReport(updatedReport);
      
      if (updateData.assignedTo) {
        toast.success("Officer Assigned! Work-order email sent.");
      } else {
        toast.success("Case Status Updated.");
      }
    } catch (err) {
      toast.error("Update failed. Check server connection.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Resolved": return "#10B981";
      case "In Progress": return "#F59E0B";
      case "Assigned": return "#3B82F6";
      default: return "#EF4444";
    }
  };

  const uniqueCategories = ["All", ...new Set(reports.map((r) => r.category).filter(Boolean))];

  return (
    <div className="min-vh-100" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <AdminNavbar />
      
      <div className="container-fluid px-lg-5 py-4">
        <header className="mb-5">
          <h2 className="fw-bold text-white mb-1">Issue Repository</h2>
          <p className="text-secondary small">Central Command for {panchayatCode} Governance</p>
        </header>

        {/* Filter Bar */}
        <section className="p-4 rounded-4 mb-5 border border-secondary border-opacity-10 shadow-sm" style={{ backgroundColor: "#16191C" }}>
          <div className="row g-3 align-items-end">
            <div className="col-md-2">
              <label className="x-small fw-bold text-secondary mb-2 uppercase">Lifecycle</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select bg-dark text-white border-secondary border-opacity-25">
                <option value="All">All Status</option>
                <option value="Submitted">Submitted</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="x-small fw-bold text-secondary mb-2 uppercase">Category</label>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="form-select bg-dark text-white border-secondary border-opacity-25">
                {uniqueCategories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="x-small fw-bold text-secondary mb-2 uppercase">From Date</label>
              <div className="position-relative">
                <FiCalendar className="position-absolute top-50 translate-middle-y ms-2 text-secondary" style={{ zIndex: 1 }} />
                <DatePicker selected={startDate} onChange={(date) => setStartDate(date)} className="form-control bg-dark text-white border-secondary border-opacity-25 ps-5" placeholderText="MM/DD/YYYY" />
              </div>
            </div>
            <div className="col-md-3">
              <label className="x-small fw-bold text-secondary mb-2 uppercase">To Date</label>
              <div className="position-relative">
                <FiCalendar className="position-absolute top-50 translate-middle-y ms-2 text-secondary" style={{ zIndex: 1 }} />
                <DatePicker selected={endDate} onChange={(date) => setEndDate(date)} className="form-control bg-dark text-white border-secondary border-opacity-25 ps-5" placeholderText="MM/DD/YYYY" />
              </div>
            </div>
            <div className="col-md-2">
               <button onClick={() => {setStatusFilter("All"); setCategoryFilter("All"); setStartDate(null); setEndDate(null);}} className="btn btn-outline-secondary w-100">Reset</button>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>
        ) : (
          <div className="row g-4">
            <AnimatePresence>
              {filteredReports.map((r) => (
                <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={r._id} className="col-xl-4 col-md-6">
                  <div className="card h-100 border-0 shadow-sm report-card" style={{ backgroundColor: "#1C1F22", borderRadius: "16px", overflow: "hidden" }}>
                    <div className="position-relative">
                      <img src={r.imageUrl || "https://via.placeholder.com/400x200?text=No+Image+Available"} className="card-img-top" style={{ height: "200px", objectFit: "cover", filter: "brightness(0.7)" }} alt={r.title} />
                      <div className="position-absolute top-0 start-0 m-3 d-flex flex-column gap-2">
                         <span className="badge rounded-pill px-3 py-2" style={{ backgroundColor: getStatusColor(r.status), fontSize: "0.65rem", letterSpacing: "0.05rem" }}>{r.status.toUpperCase()}</span>
                         {r.urgencyScore && (
                           <span className="badge rounded-pill bg-dark border border-warning text-warning" style={{ fontSize: "0.65rem" }}>
                             URGENCY: {r.urgencyScore}/10
                           </span>
                         )}
                      </div>
                    </div>
                    <div className="card-body d-flex flex-column p-4">
                      <div className="mb-3">
                        <span className="text-warning x-small fw-bold uppercase mb-1 d-block">{r.category}</span>
                        <h5 className="card-title fw-bold text-white mb-0">{r.title}</h5>
                      </div>
                      <p className="text-secondary small mb-4 line-clamp-2" style={{ minHeight: "2.8rem" }}>{r.description}</p>
                      
                      <div className="mt-auto pt-3 border-top border-secondary border-opacity-10 d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                          <div className="rounded-circle bg-dark d-flex align-items-center justify-content-center border border-secondary border-opacity-25" style={{ width: "36px", height: "36px" }}>
                            <FiUser size={16} className={r.assignedTo ? "text-warning" : "text-secondary"} />
                          </div>
                          <div className="x-small">
                            <div className="text-white fw-bold">{r.assignedTo?.name || "Unassigned"}</div>
                            <div className="text-secondary opacity-75">{r.assignedTo ? "Primary Officer" : "Waiting"}</div>
                          </div>
                        </div>
                        <button className="btn btn-warning btn-sm px-4 rounded-pill fw-bold shadow-sm" onClick={() => setSelectedReport(r)}>Details <FiChevronRight /></button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Detailed Modal */}
        <AnimatePresence>
          {selectedReport && (
            <div className="modal-backdrop d-flex justify-content-center align-items-center p-3" style={{ backgroundColor: "rgba(0,0,0,0.9)", position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1050 }}>
              <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="bg-dark rounded-4 shadow-xl overflow-hidden border border-secondary border-opacity-20" style={{ width: "100%", maxWidth: "1000px", height: "auto", maxHeight: "95vh" }}>
                <div className="row g-0 h-100">
                  
                  {/* Left Column: Image & Evidence */}
                  <div className="col-md-5 bg-black d-none d-md-block border-end border-secondary border-opacity-10">
                    <div className="h-100 w-100 d-flex flex-column">
                        <img src={selectedReport.imageUrl} className="w-100 flex-grow-1" style={{ objectFit: "cover", height: "70%" }} alt="Evidence" />
                        <div className="p-4 bg-dark bg-opacity-50">
                            <h6 className="text-warning uppercase x-small fw-bold mb-3"><FiInfo className="me-2" /> Technical Metadata</h6>
                            <div className="d-flex flex-column gap-2 small text-secondary">
                                <span className="d-flex justify-content-between">ID: <code className="text-white">{selectedReport._id}</code></span>
                                <span className="d-flex justify-content-between">Panchayat: <span className="text-white">{selectedReport.panchayatCode}</span></span>
                                <span className="d-flex justify-content-between">Lat/Lng: <span className="text-white">{selectedReport.location?.lat.toFixed(4)}, {selectedReport.location?.lng.toFixed(4)}</span></span>
                            </div>
                        </div>
                    </div>
                  </div>

                  {/* Right Column: Information & Controls */}
                  <div className="col-md-7 p-4 p-lg-5 position-relative overflow-auto custom-scrollbar" style={{ maxHeight: "95vh", backgroundColor: "#16191C" }}>
                    <button className="btn btn-dark rounded-circle position-absolute top-0 end-0 m-4 shadow-sm border border-secondary border-opacity-25" onClick={() => setSelectedReport(null)}><FiX size={20} /></button>
                    
                    <header className="mb-4 pt-2">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <span className="badge rounded-pill px-3 py-2" style={{ backgroundColor: `${getStatusColor(selectedReport.status)}20`, color: getStatusColor(selectedReport.status), border: `1px solid ${getStatusColor(selectedReport.status)}40`, fontSize: "0.75rem", fontWeight: "700" }}>
                                {selectedReport.status.toUpperCase()}
                            </span>
                            {selectedReport.urgencyScore > 7 && (
                                <span className="badge bg-danger text-white px-3 py-2 d-flex align-items-center gap-2" style={{ fontSize: "0.75rem", fontWeight: "700" }}>
                                    <FiAlertTriangle size={14} /> HIGH PRIORITY
                                </span>
                            )}
                        </div>
                        <h2 className="fw-bold text-white mb-2" style={{ fontSize: "1.75rem" }}>{selectedReport.title}</h2>
                        <div className="d-flex align-items-center text-warning small fw-bold gap-2">
                            <FiLayers /> {selectedReport.category.toUpperCase()}
                        </div>
                    </header>

                    {/* Metadata Grid */}
                    <div className="row mb-5 g-4 bg-dark bg-opacity-40 p-3 rounded-4 border border-secondary border-opacity-10">
                      <div className="col-sm-6">
                         <div className="d-flex gap-3">
                            <div className="bg-warning bg-opacity-10 p-2 rounded-3 h-fit-content"><FiMapPin className="text-warning" size={20} /></div>
                            <div>
                              <div className="x-small fw-bold text-secondary text-uppercase mb-1" style={{ letterSpacing: "1px" }}>Location Details</div>
                              <div className="small text-white opacity-90 fw-medium">{addressMap[`${selectedReport.location?.lat},${selectedReport.location?.lng}`] || "Address Lookup Failed"}</div>
                            </div>
                         </div>
                      </div>
                      <div className="col-sm-6">
                         <div className="d-flex gap-3">
                            <div className="bg-warning bg-opacity-10 p-2 rounded-3 h-fit-content"><FiClock className="text-warning" size={20} /></div>
                            <div>
                              <div className="x-small fw-bold text-secondary text-uppercase mb-1" style={{ letterSpacing: "1px" }}>Report Date</div>
                              <div className="small text-white opacity-90 fw-medium">{new Date(selectedReport.createdAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}</div>
                            </div>
                         </div>
                      </div>
                    </div>

                    {/* Description Section */}
                    <div className="mb-5">
                      <label className="x-small fw-bold text-secondary text-uppercase mb-3 d-block" style={{ letterSpacing: "1px" }}>Citizen Statement</label>
                      <div className="p-4 rounded-4" style={{ backgroundColor: "#22262B", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <p className="small text-white lh-lg mb-0" style={{ opacity: 0.85, fontSize: "0.95rem" }}>{selectedReport.description}</p>
                      </div>
                    </div>

                    {/* DISPATCH CONTROL PANEL */}
                    <div className="p-4 rounded-4 bg-black border border-warning border-opacity-20 shadow-lg">
                       <div className="d-flex align-items-center gap-2 mb-4">
                          <FiShield className="text-warning" />
                          <label className="x-small fw-bold text-white text-uppercase mb-0" style={{ letterSpacing: "1.5px" }}>Management Actions</label>
                       </div>
                       
                       <div className="row g-4">
                          {/* Officer Assignment */}
                          <div className="col-md-6">
                             <label className="x-small text-secondary mb-2 uppercase fw-bold">Designated Officer</label>
                             <div className="position-relative">
                                <FiUser className="position-absolute top-50 translate-middle-y ms-3 text-secondary" style={{ zIndex: 1 }} />
                                <select 
                                    className="form-select bg-dark text-white border-secondary border-opacity-25 ps-5 py-3" 
                                    value={selectedReport.assignedTo?._id || ""} 
                                    onChange={(e) => handleUpdateReport(selectedReport._id, { assignedTo: e.target.value || null })}
                                >
                                    <option value="">-- No Officer Assigned --</option>
                                    {officers.map(off => (
                                    <option key={off._id} value={off._id}>{off.name} ({off.role})</option>
                                    ))}
                                </select>
                             </div>
                          </div>

                          {/* Status Pipeline */}
                          <div className="col-md-6">
                             <label className="x-small text-secondary mb-2 uppercase fw-bold">Case Status</label>
                             <select 
                                className="form-select bg-dark text-white border-secondary border-opacity-25 py-3" 
                                value={selectedReport.status} 
                                onChange={(e) => handleUpdateReport(selectedReport._id, { status: e.target.value })}
                             >
                                <option value="Submitted">SUBMITTED</option>
                                <option value="Assigned">ASSIGNED</option>
                                <option value="In Progress">IN PROGRESS</option>
                                <option value="Resolved">RESOLVED</option>
                             </select>
                          </div>
                       </div>

                       {/* Deadline Display */}
                       {selectedReport.deadline && (
                        <div className="mt-4 p-3 rounded-4 bg-danger bg-opacity-10 border border-danger border-opacity-20 d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-danger bg-opacity-20 p-2 rounded-circle"><FiClock className="text-danger" /></div>
                                <div>
                                    <div className="x-small fw-bold text-danger text-uppercase mb-0">Resolution Deadline (SLA)</div>
                                    <div className="small text-danger fw-bold">{new Date(selectedReport.deadline).toLocaleString()}</div>
                                </div>
                            </div>
                            <span className="badge bg-danger bg-opacity-20 text-white border border-danger border-opacity-20 px-3 py-2" style={{ fontSize: "0.6rem" }}>URGENT</span>
                        </div>
                       )}
                       
                       <div className="mt-4 pt-4 border-top border-secondary border-opacity-10 d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center gap-2 text-secondary">
                             <FiMail className="text-success" size={16} />
                             <span className="x-small fw-medium">Real-time Officer Email Dispatch Active</span>
                          </div>
                          <button className="btn btn-warning px-4 py-2 fw-bold shadow-sm" style={{ borderRadius: "8px" }} onClick={() => setSelectedReport(null)}>Confirm & Exit</button>
                       </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .x-small { font-size: 0.72rem; }
        .uppercase { text-transform: uppercase; letter-spacing: 0.1em; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .form-select, .form-control { border-radius: 12px; font-size: 0.9rem; transition: all 0.2s; }
        .form-select:focus, .form-control:focus { box-shadow: 0 0 0 4px rgba(255, 185, 85, 0.15); border-color: #FFB955; background-color: #1a1e22; }
        .modal-backdrop { backdrop-filter: blur(15px); }
        .shadow-xl { box-shadow: 0 40px 80px -20px rgba(0, 0, 0, 0.8); }
        .report-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); border: 1px solid rgba(255,255,255,0.05) !important; }
        .report-card:hover { transform: translateY(-8px); border-color: rgba(255, 185, 85, 0.3) !important; box-shadow: 0 15px 30px -5px rgba(0,0,0,0.5) !important; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 185, 85, 0.3); }
        .h-fit-content { height: fit-content; }
      `}</style>
    </div>
  );
}

export default AdminReports;