import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";
import { motion, AnimatePresence } from "framer-motion";
import { FiUserPlus, FiEdit2, FiTrash2, FiLink, FiX, FiPhone, FiMail, FiUserCheck } from "react-icons/fi";

function AdminOfficers() {
  const [officers, setOfficers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "" });
  const [editingId, setEditingId] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [allReports, setAllReports] = useState([]);
  const [selectedReportIds, setSelectedReportIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const panchayatCode = localStorage.getItem("panchayatCode");

  const getBackendURL = useCallback(() => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }, []);

  const fetchReports = useCallback(async () => {
    try {
      const res = await fetch(`${getBackendURL()}/api/reports?panchayatCode=${panchayatCode}`);
      if (!res.ok) throw new Error("Failed to fetch reports");
      const data = await res.json();
      setAllReports(data);
    } catch (error) {
      toast.error("Failed to load reports");
    }
  }, [getBackendURL, panchayatCode]);

  const fetchOfficers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${getBackendURL()}/api/officers?panchayatCode=${panchayatCode}`);
      if (!res.ok) throw new Error("Failed to fetch officers");
      const data = await res.json();
      setOfficers(data);
    } catch {
      toast.error("Failed to load officers");
    } finally {
      setLoading(false);
    }
  }, [getBackendURL, panchayatCode]);

  useEffect(() => {
    fetchOfficers();
    fetchReports();
  }, [fetchOfficers, fetchReports]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? "PATCH" : "POST";
    const url = editingId
      ? `${getBackendURL()}/api/officers/${editingId}`
      : `${getBackendURL()}/api/officers`;

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, panchayatCode }),
      });

      if (res.ok) {
        toast.success(editingId ? "Officer profile updated" : "New officer registered");
        setForm({ name: "", email: "", phone: "", role: "" });
        setEditingId(null);
        await fetchOfficers();
      } else {
        toast.error("Failed to save officer data");
      }
    } catch {
      toast.error("Network error: Could not save officer");
    }
  };

  const handleEdit = (officer) => {
    setForm({
      name: officer.name,
      email: officer.email,
      phone: officer.phone,
      role: officer.role,
    });
    setEditingId(officer._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this officer?")) return;
    try {
      const res = await fetch(`${getBackendURL()}/api/officers/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Officer removed successfully");
        await fetchOfficers();
      } else {
        toast.error("Failed to delete officer");
      }
    } catch {
      toast.error("Network error");
    }
  };

  const isAssignedToCurrentOfficer = (r) => {
    if (!r.assignedTo || !selectedOfficer) return false;
    const assignedId = typeof r.assignedTo === "string" ? r.assignedTo : r.assignedTo?._id;
    return assignedId && selectedOfficer._id && assignedId.toString() === selectedOfficer._id.toString();
  };

  const openAssignModal = async (officer) => {
    setSelectedOfficer(officer);
    setShowAssignModal(true);
    setSelectedReportIds([]);
    await fetchReports();
  };

  const handleAssign = async () => {
    if (!selectedOfficer || selectedReportIds.length === 0) return;

    try {
      for (const reportId of selectedReportIds) {
        await fetch(`${getBackendURL()}/api/reports/${reportId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assignedTo: selectedOfficer._id,
            status: "In Progress",
          }),
        });

        await fetch(`${getBackendURL()}/api/notify-officer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            officerId: selectedOfficer._id,
            reportId,
          }),
        });
      }

      await fetchReports();
      toast.success(`Assigned ${selectedReportIds.length} tasks to ${selectedOfficer.name}`);
      setShowAssignModal(false);
      setSelectedReportIds([]);
    } catch {
      toast.error("Assignment operation failed");
    }
  };

  return (
    <div className="min-vh-100" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <AdminNavbar />
      
      <div className="container-fluid px-lg-5 py-4">
        <header className="mb-5">
          <h2 className="fw-bold text-white mb-1">Administrative Personnel</h2>
          <p className="text-secondary small">Register officers and delegate field tasks for {panchayatCode}</p>
        </header>

        {/* Registration Form Card */}
        <section className="p-4 rounded-4 mb-5 border border-secondary border-opacity-10 shadow-sm" style={{ backgroundColor: "#16191C" }}>
          <h5 className="text-warning mb-4 d-flex align-items-center gap-2">
            <FiUserPlus /> {editingId ? "Modify Personnel Record" : "Register New Officer"}
          </h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="x-small fw-bold text-secondary mb-2 uppercase tracking-widest">Full Name</label>
              <input
                className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                placeholder="Ex: Rajesh Kumar"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="x-small fw-bold text-secondary mb-2 uppercase tracking-widest">Email Address</label>
              <input
                type="email"
                className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                placeholder="officer@panchayat.gov"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="x-small fw-bold text-secondary mb-2 uppercase tracking-widest">Phone Number</label>
              <input
                className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                placeholder="+91"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="x-small fw-bold text-secondary mb-2 uppercase tracking-widest">Department/Role</label>
              <input
                className="form-control bg-dark text-white border-secondary border-opacity-25 py-2 shadow-none"
                placeholder="Ex: Health Inspector"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                required
              />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button type="submit" className="btn btn-warning w-100 fw-bold py-2 shadow-sm">
                {editingId ? "Update Record" : "Confirm Entry"}
              </button>
            </div>
          </form>
          {editingId && (
             <button className="btn btn-link text-secondary x-small mt-2" onClick={() => {setEditingId(null); setForm({name: "", email: "", phone: "", role: ""});}}>Cancel Editing</button>
          )}
        </section>

        {/* Officers Table */}
        <div className="rounded-4 overflow-hidden border border-secondary border-opacity-10 shadow-lg">
          <div className="table-responsive">
            <table className="table table-dark table-hover mb-0" style={{ backgroundColor: "#111315" }}>
              <thead className="bg-black text-secondary">
                <tr>
                  <th className="p-4 x-small uppercase tracking-wider">Officer Details</th>
                  <th className="p-4 x-small uppercase tracking-wider">Contact Information</th>
                  <th className="p-4 x-small uppercase tracking-wider">Designation</th>
                  <th className="p-4 x-small uppercase tracking-wider text-end">Operational Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="4" className="text-center p-5"><div className="spinner-border text-warning"></div></td></tr>
                ) : officers.length === 0 ? (
                  <tr><td colSpan="4" className="text-center p-5 text-secondary">No personnel records found.</td></tr>
                ) : (
                  officers.map((o) => (
                    <tr key={o._id} className="align-middle border-bottom border-secondary border-opacity-10">
                      <td className="p-4">
                        <div className="d-flex align-items-center gap-3">
                          <div className="rounded-circle bg-warning text-dark d-flex align-items-center justify-content-center fw-bold" style={{ width: "40px", height: "40px" }}>
                            {o.name.charAt(0)}
                          </div>
                          <div className="fw-bold text-white">{o.name}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="small text-secondary mb-1"><FiMail className="me-2 text-warning opacity-75" />{o.email}</div>
                        <div className="small text-secondary"><FiPhone className="me-2 text-warning opacity-75" />{o.phone}</div>
                      </td>
                      <td className="p-4">
                        <span className="badge bg-dark border border-secondary text-secondary px-3 py-2 fw-normal uppercase x-small">
                          {o.role}
                        </span>
                      </td>
                      <td className="p-4 text-end">
                        <div className="d-flex gap-2 justify-content-end">
                          <button className="btn btn-outline-light btn-sm px-3 rounded-pill" onClick={() => handleEdit(o)}>
                            <FiEdit2 className="me-1" /> Edit
                          </button>
                          <button className="btn btn-outline-warning btn-sm px-3 rounded-pill" onClick={() => openAssignModal(o)}>
                            <FiLink className="me-1" /> Delegate
                          </button>
                          <button className="btn btn-outline-danger btn-sm p-2 rounded-circle" onClick={() => handleDelete(o._id)}>
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delegate Modal */}
        <AnimatePresence>
          {showAssignModal && (
            <div className="modal-backdrop d-flex justify-content-center align-items-center p-3" style={{ backgroundColor: "rgba(0,0,0,0.85)", position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1050, backdropFilter: "blur(8px)" }}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-dark rounded-4 shadow-xl overflow-hidden" style={{ width: "100%", maxWidth: "600px", border: "1px solid #333" }}>
                <div className="p-4 p-lg-5">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="text-warning fw-bold mb-0">Delegate Field Operations</h5>
                    <button className="btn text-secondary p-0" onClick={() => setShowAssignModal(false)}><FiX size={24} /></button>
                  </div>
                  
                  <div className="p-3 rounded-3 bg-black border border-secondary border-opacity-20 mb-4 d-flex align-items-center gap-3">
                    <div className="bg-warning rounded p-2 text-dark"><FiUserCheck size={20} /></div>
                    <div>
                      <div className="x-small text-secondary uppercase fw-bold tracking-wider">Active Officer</div>
                      <div className="text-white fw-bold">{selectedOfficer?.name}</div>
                    </div>
                  </div>

                  {/* Task Lists Logic as provided before */}
                  <div className="mb-4">
                    <label className="x-small fw-bold text-secondary text-uppercase mb-3 d-block tracking-widest">Current Loadout</label>
                    <div className="list-group list-group-flush border-0">
                      {allReports.filter(isAssignedToCurrentOfficer).length === 0 ? (
                        <div className="text-secondary small italic px-1 opacity-50">No tasks currently assigned.</div>
                      ) : (
                        allReports.filter(isAssignedToCurrentOfficer).map((r) => (
                          <div key={r._id} className="list-group-item bg-transparent border-secondary border-opacity-10 px-0 d-flex justify-content-between align-items-center">
                            <span className="text-white small text-truncate pe-3">{r.title}</span>
                            <button className="btn btn-link text-danger p-0 x-small text-decoration-none" onClick={async () => {
                              try {
                                await fetch(`${getBackendURL()}/api/reports/${r._id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ assignedTo: null, status: "Submitted" }),
                                });
                                await fetchReports();
                                toast.success("Task withdrawn");
                              } catch { toast.error("Recall failed"); }
                            }}>Revoke</button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="x-small fw-bold text-secondary text-uppercase mb-3 d-block tracking-widest">Queue available tasks</label>
                    <div className="list-group border border-secondary border-opacity-20 rounded-3 overflow-auto" style={{ maxHeight: "200px" }}>
                      {allReports.filter((r) => !r.assignedTo).length === 0 ? (
                        <div className="p-3 text-secondary x-small opacity-50">Operational queue is empty.</div>
                      ) : (
                        allReports.filter((r) => !r.assignedTo).map((r) => (
                          <label key={r._id} className="list-group-item bg-black bg-opacity-25 border-secondary border-opacity-10 text-white d-flex align-items-center py-3">
                            <input
                              type="checkbox"
                              className="form-check-input me-3 bg-dark border-secondary shadow-none"
                              checked={selectedReportIds.includes(r._id)}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedReportIds([...selectedReportIds, r._id]);
                                else setSelectedReportIds(selectedReportIds.filter((id) => id !== r._id));
                              }}
                            />
                            <div className="small text-truncate">{r.title} <span className="text-warning x-small ms-2 opacity-75">[{r.category}]</span></div>
                          </label>
                        ))
                      )}
                    </div>
                  </div>

                  <button className="btn btn-warning w-100 py-3 fw-bold rounded-3 shadow-lg" onClick={handleAssign} disabled={selectedReportIds.length === 0}>
                    Confirm Assignment ({selectedReportIds.length})
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-wider { letter-spacing: 0.05em; }
        .tracking-widest { letter-spacing: 0.15em; }
        .form-control:focus { background-color: #000 !important; border-color: #fbbf24 !important; color: #fff !important; }
        .table-hover tbody tr:hover { background-color: rgba(255, 176, 0, 0.02) !important; }
        .modal-backdrop { backdrop-filter: blur(8px); }
      `}</style>
    </div>
  );
}

export default AdminOfficers;