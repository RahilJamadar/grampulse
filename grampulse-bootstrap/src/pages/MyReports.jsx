import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import Navbar from "../components/Navbar";
import { onAuthStateChanged } from "firebase/auth";

function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [addressMap, setAddressMap] = useState({});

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

  useEffect(() => {
    if (!user) return;

    const fetchReports = async () => {
      const email = user.email?.toLowerCase();
      const getBackendURL = () => {
        const host = window.location.hostname;
        return `http://${host}:5000`;
      };

      try {
        const res = await fetch(
          `${getBackendURL()}/api/reports?email=${email}&uid=${user.uid}`
        );
        const data = await res.json();
        setReports(data);

        const addressPromises = data.map(async (r) => {
          if (r.location?.lat && r.location?.lng) {
            const key = `${r.location.lat},${r.location.lng}`;
            try {
              const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${r.location.lat}&lon=${r.location.lng}`
              );
              const geo = await res.json();
              return { key, address: geo.display_name || key };
            } catch {
              return { key, address: key };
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
        setReports([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [user]);

  const statusColor = {
    Submitted: "#FFB955",
    "In Progress": "#5D743c",
    Resolved: "#4CAF50",
    Unknown: "#888",
  };

  return (
    <>
      <Navbar />
      <div
        className="container py-5"
        style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}
      >
        <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>
          My Submitted Reports
        </h2>

        {loading ? (
          <p className="text-white">Loading reports...</p>
        ) : reports.length === 0 ? (
          <div className="text-center mt-5">
            <p className="text-white fs-5">You haven’t submitted any reports yet.</p>
          </div>
        ) : (
          <div className="row g-4">
            {[...reports]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map((report, i) => {
                const safeStatus = report.status || "Unknown";
                const locKey = report.location
                  ? `${report.location.lat},${report.location.lng}`
                  : null;
                const fullAddress = locKey ? addressMap[locKey] : null;

                return (
                  <div className="col-md-6 col-lg-4" key={`${report._id}-${i}`}>
                    <div
                      className="card h-100 p-3 shadow-sm position-relative"
                      style={{
                        backgroundColor: "#2a2a2a",
                        border: "1px solid #444",
                        transition: "transform 0.2s",
                      }}
                    >
                      <h5 className="fw-semibold mb-2" style={{ color: "#5D743c" }}>
                        {report.title}
                      </h5>

                      <span
                        className="badge mb-2 me-2"
                        style={{
                          backgroundColor: "#FFB955",
                          color: "#1f1f1f",
                          fontSize: "0.85rem",
                        }}
                      >
                        {report.category}
                      </span>

                      <span
                        className="badge mb-2"
                        style={{
                          backgroundColor: statusColor[safeStatus],
                          color: "#1f1f1f",
                          fontSize: "0.85rem",
                        }}
                      >
                        {safeStatus}
                      </span>

                      <p className="mb-1 text-white">
                        <strong>Submitted:</strong>{" "}
                        {new Date(report.createdAt).toLocaleString()}
                      </p>

                      {report.location && (
                        <div className="mb-2 text-white">
                          <strong>Location:</strong>{" "}
                          <span
                            className="badge bg-dark text-light"
                            style={{
                              maxWidth: "100%",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              display: "inline-block",
                              verticalAlign: "middle",
                              cursor: "pointer",
                              position: "relative",
                            }}
                            title={fullAddress}
                          >
                            {fullAddress?.slice(0, 50) || "—"}
                            <div
                              className="position-absolute"
                              style={{
                                top: "100%",
                                left: 0,
                                width: "100%",
                                zIndex: 10,
                                display: "none",
                                backgroundColor: "#000",
                                border: "1px solid #555",
                                padding: "4px",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.display = "block";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            ></div>
                          </span>
                          <div
                            className="map-preview mt-2"
                            style={{
                              position: "relative",
                              height: "150px",
                              overflow: "hidden",
                              borderRadius: "6px",
                              border: "1px solid #555",
                            }}
                          >
                            <iframe
                              title="map"
                              src={`https://www.openstreetmap.org/export/embed.html?bbox=${report.location.lng - 0.005},${report.location.lat - 0.005},${report.location.lng + 0.005},${report.location.lat + 0.005}&layer=mapnik&marker=${report.location.lat},${report.location.lng}`}
                              style={{
                                width: "100%",
                                height: "100%",
                                border: "none",
                              }}
                              loading="lazy"
                            ></iframe>
                          </div>
                        </div>
                      )}

                      {report.imageUrl ? (
                        <a
                          href={report.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="d-block mt-3"
                        >
                          <img
                            src={report.imageUrl}
                            alt="Report"
                            className="img-fluid rounded"
                            style={{
                              maxHeight: "150px",
                              objectFit: "cover",
                              border: "1px solid #555",
                              transition: "transform 0.3s",
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
                            onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
                          />
                        </a>
                      ) : (
                        <div className="text-muted mt-3">No image attached</div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </>
  );
}

export default MyReports;