import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import AdminNavbar from "./AdminNavbar";

function AdminOfficers() {
  const [officers, setOfficers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "" });
  const [editingId, setEditingId] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [allReports, setAllReports] = useState([]);
  const [selectedReportIds, setSelectedReportIds] = useState([]);
  const panchayatCode = localStorage.getItem("panchayatCode");

  const getBackendURL = () => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  };

  const fetchReports = async () => {
    try {
      const res = await fetch(`${getBackendURL()}/api/reports?panchayatCode=${panchayatCode}`);
      if (!res.ok) throw new Error("Failed to fetch reports");
      const data = await res.json();
      setAllReports(data);
    } catch (error) {
      toast.error("Failed to load reports");
    }
  };

  const fetchOfficers = async () => {
    try {
      const res = await fetch(`${getBackendURL()}/api/officers?panchayatCode=${panchayatCode}`);
      if (!res.ok) throw new Error("Failed to fetch officers");
      const data = await res.json();
      setOfficers(data);
    } catch {
      toast.error("Failed to load officers");
    }
  };

  useEffect(() => {
    fetchOfficers();
    fetchReports();
  }, [panchayatCode]);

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
        toast.success(editingId ? "Officer updated" : "Officer created");
        setForm({ name: "", email: "", phone: "", role: "" });
        setEditingId(null);
        await fetchOfficers();
      } else {
        toast.error("Failed to save officer");
      }
    } catch {
      toast.error("Failed to save officer");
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
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this officer?")) return;
    try {
      const res = await fetch(`${getBackendURL()}/api/officers/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Officer deleted");
        await fetchOfficers();
      } else {
        toast.error("Failed to delete officer");
      }
    } catch {
      toast.error("Failed to delete officer");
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
      toast.success("Reports assigned successfully");
      setShowAssignModal(false);
      setSelectedReportIds([]);
    } catch {
      toast.error("Assignment failed");
    }
  };

  return (
    <div
      className=""
      style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}
    >
      <AdminNavbar />
      <div className="flex-grow-1 p-4">
        <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>
          👮 Officer Management
        </h2>

        <form onSubmit={handleSubmit} className="mb-4 row g-3">
          <div className="col-md-3">
            <label className="form-label text-light">Name</label>
            <input
              className="form-control bg-dark text-light"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label text-light">Email</label>
            <input
              type="email"
              className="form-control bg-dark text-light"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label text-light">Phone</label>
            <input
              className="form-control bg-dark text-light"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label text-light">Role</label>
            <input
              className="form-control bg-dark text-light"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button type="submit" className="btn btn-warning w-100">
              {editingId ? "Update" : "Create"}
            </button>
          </div>
        </form>

        <table className="table table-dark table-bordered">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {officers.map((o) => (
              <tr key={o._id}>
                <td>{o.name}</td>
                <td>{o.email}</td>
                <td>{o.phone}</td>
                <td>{o.role}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-light me-2"
                    onClick={() => handleEdit(o)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger me-2"
                    onClick={() => handleDelete(o._id)}
                  >
                    Delete
                  </button>
                  <button
                    className="btn btn-sm btn-outline-warning"
                    onClick={() => openAssignModal(o)}
                  >
                    Assign Report
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Modal */}
        {showAssignModal && (
          <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex justify-content-center align-items-center">
            <div
              className="bg-black p-4 rounded position-relative"
              style={{ width: "500px", maxHeight: "80vh", overflowY: "auto" }}
            >
              <button
                className="btn-close position-absolute top-0 end-0 m-3"
                onClick={() => setShowAssignModal(false)}
                aria-label="Close"
                style={{ filter: "invert(1)" }}
              ></button>

              <h5 className="text-warning mb-3">
                Manage Reports for {selectedOfficer?.name}
              </h5>

              {/* Assigned Reports */}
              <h6 className="text-light">Assigned Reports</h6>
              <ul className="list-group mb-3">
                {allReports.filter(isAssignedToCurrentOfficer).length === 0 ? (
                  <li className="list-group-item bg-dark text-white">
                    No reports assigned
                  </li>
                ) : (
                  allReports
                    .filter(isAssignedToCurrentOfficer)
                    .map((r) => (
                      <li
                        key={r._id}
                        className="list-group-item bg-dark text-light d-flex justify-content-between align-items-center"
                      >
                        <span>{r.title || "Untitled Report"}</span>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={async () => {
                            try {
                              await fetch(`${getBackendURL()}/api/reports/${r._id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  assignedTo: null,
                                  status: "Submitted",
                                }),
                              });
                              await fetchReports();
                              toast.success("Report unassigned");
                            } catch {
                              toast.error("Failed to unassign report");
                            }
                          }}
                        >
                          Remove
                        </button>
                      </li>
                    ))
                )}
              </ul>

              {/* Unassigned Reports */}
              <h6 className="text-light">Unassigned Reports</h6>
              {allReports.filter((r) => !r.assignedTo).length === 0 ? (
                <p className="text-light">No unassigned reports available.</p>
              ) : (
                <ul className="list-group mb-3">
                  {allReports
                    .filter((r) => !r.assignedTo)
                    .map((r) => (
                      <li
                        key={r._id}
                        className="list-group-item bg-dark text-light d-flex justify-content-between align-items-center"
                      >
                        <span>{r.title || "Untitled Report"}</span>
                        <input
                          type="checkbox"
                          checked={selectedReportIds.includes(r._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedReportIds([...selectedReportIds, r._id]);
                            } else {
                              setSelectedReportIds(
                                selectedReportIds.filter((id) => id !== r._id)
                              );
                            }
                          }}
                        />
                      </li>
                    ))}
                </ul>
              )}

              <div className="d-flex justify-content-end gap-2">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowAssignModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-warning"
                  onClick={handleAssign}
                  disabled={selectedReportIds.length === 0}
                >
                  Assign Selected
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOfficers;
