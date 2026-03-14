import { useEffect, useState, useCallback } from "react";
import { auth } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { FiMapPin, FiCalendar, FiBox, FiCheckCircle, FiClock, FiAlertCircle, FiExternalLink } from "react-icons/fi";

function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [addressMap, setAddressMap] = useState({});

  const getBackendURL = useCallback(() => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchReports = useCallback(async () => {
    if (!user) return;
    const email = user.email?.toLowerCase();

    try {
      const res = await fetch(`${getBackendURL()}/api/reports?email=${email}&uid=${user.uid}`);
      const data = await res.json();
      setReports(data);

      // Reverse Geocoding
      const addressPromises = data.map(async (r) => {
        if (r.location?.lat && r.location?.lng) {
          const key = `${r.location.lat},${r.location.lng}`;
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${r.location.lat}&lon=${r.location.lng}`
            );
            const geo = await res.json();
            return { key, address: geo.display_name.split(',').slice(0, 3).join(',') || "Location Found" };
          } catch {
            return { key, address: "Address unavailable" };
          }
        }
        return null;
      });

      const resolved = await Promise.all(addressPromises);
      const map = {};
      resolved.forEach((item) => {
        if (item) map[item.key] = item.address;
      });
      setAddressMap(map);
    } catch (err) {
      console.error("Error fetching reports:", err);
      toast.error("Could not sync your reports");
    } finally {
      setLoading(false);
    }
  }, [user, getBackendURL]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const getStatusConfig = (status) => {
    switch (status) {
      case "Resolved": return { color: "#10B981", icon: <FiCheckCircle /> };
      case "In Progress": return { color: "#3B82F6", icon: <FiClock /> };
      default: return { color: "#FFB000", icon: <FiAlertCircle /> };
    }
  };

  return (
    <div className="min-vh-100 pb-5" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      
      <div className="container py-5 mt-lg-2">
        <header className="mb-5 d-flex justify-content-between align-items-end">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="fw-bold text-white mb-1">My Submission History</h2>
            <p className="text-secondary small uppercase tracking-widest">Tracking your civic contributions</p>
          </motion.div>
          <div className="text-end d-none d-md-block">
             <span className="badge bg-dark border border-secondary text-secondary px-3 py-2">Total: {reports.length}</span>
          </div>
        </header>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status"></div>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-5 rounded-4 border border-secondary border-dashed" style={{ borderStyle: 'dashed' }}>
            <FiBox size={48} className="text-secondary mb-3 opacity-25" />
            <p className="text-secondary">No reports found in your record.</p>
          </div>
        ) : (
          <div className="row g-4">
            <AnimatePresence>
              {[...reports]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((report, i) => {
                  const config = getStatusConfig(report.status);
                  const locKey = report.location ? `${report.location.lat},${report.location.lng}` : null;

                  return (
                    <motion.div 
                      key={report._id} 
                      className="col-md-6 col-lg-4"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <div className="card h-100 border-0 shadow-sm overflow-hidden" style={{ backgroundColor: "#16191C", borderRadius: "16px" }}>
                        {/* Image Preview Header */}
                        <div className="position-relative" style={{ height: "140px", backgroundColor: "#000" }}>
                          {report.imageUrl ? (
                            <img src={report.imageUrl} alt="Evidence" className="w-100 h-100" style={{ objectFit: "cover", opacity: 0.7 }} />
                          ) : (
                            <div className="w-100 h-100 d-flex align-items-center justify-content-center text-secondary small">No image provided</div>
                          )}
                          <div className="position-absolute bottom-0 start-0 m-3">
                             <span className="badge rounded-pill bg-warning text-black x-small fw-bold uppercase tracking-wider">{report.category}</span>
                          </div>
                        </div>

                        <div className="card-body p-4">
                          <h5 className="text-white fw-bold mb-3">{report.title}</h5>
                          
                          <div className="space-y-3 mb-4">
                            <div className="d-flex align-items-start gap-2 text-secondary x-small mb-2">
                              <FiCalendar className="mt-1" /> {new Date(report.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                            </div>
                            <div className="d-flex align-items-start gap-2 text-secondary x-small mb-3">
                              <FiMapPin className="mt-1" /> 
                              <span className="text-truncate" title={addressMap[locKey]}>
                                {addressMap[locKey] || "GPS Coordinates Registered"}
                              </span>
                            </div>
                          </div>

                          <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary border-opacity-10">
                            <div className="d-flex align-items-center gap-2" style={{ color: config.color }}>
                              {config.icon} <span className="x-small fw-bold uppercase tracking-wider">{report.status || "Submitted"}</span>
                            </div>
                            {report.location && (
                              <a 
                                href={`https://www.google.com/maps?q=${report.location.lat},${report.location.lng}`} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-secondary hover-white transition"
                              >
                                <FiExternalLink size={16} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.15em; }
        .tracking-wider { letter-spacing: 0.05em; }
        .hover-white:hover { color: #fff !important; }
        .transition { transition: all 0.2s ease; }
      `}</style>
    </div>
  );
}

export default MyReports;