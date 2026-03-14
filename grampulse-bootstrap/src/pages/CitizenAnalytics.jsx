import { useEffect, useState, useCallback, useMemo } from "react";
import { auth } from "../services/firebase";
import Navbar from "../components/Navbar";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler
} from "chart.js";
import { Pie, Bar, Line } from "react-chartjs-2";
import { motion } from "framer-motion";
import { FiTrendingUp, FiPieChart, FiBarChart2 } from "react-icons/fi";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler
);

function CitizenAnalytics() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const getBackendURL = useCallback(() => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }, []);

  const fetchReports = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const res = await fetch(`${getBackendURL()}/api/reports?uid=${user.uid}`);
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  }, [getBackendURL]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Derived Data & Chart Logic
  const stats = useMemo(() => {
    const total = reports.length;
    const resolved = reports.filter((r) => r.status === "Resolved").length;
    const inProgress = reports.filter((r) => r.status === "In Progress").length;
    const impactScore = resolved * 10 + total * 2;

    const categoryCounts = {};
    const statusCounts = { Submitted: 0, "In Progress": 0, Resolved: 0 };
    const dailyCounts = {};

    reports.forEach((r) => {
      categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
      statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
      const date = new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
    });

    return { total, resolved, inProgress, impactScore, categoryCounts, statusCounts, dailyCounts };
  }, [reports]);

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: "#94a3b8", font: { family: 'Inter' } } }
    },
    scales: {
      y: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8" } },
      x: { grid: { display: false }, ticks: { color: "#94a3b8" } }
    }
  };

  return (
    <div className="min-vh-100 pb-5" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      
      <main className="container py-5 mt-lg-2">
        <header className="mb-5">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="fw-bold text-white mb-1">Impact Analytics</h2>
            <p className="text-secondary small uppercase tracking-widest">Visualizing your contribution to the community</p>
          </motion.div>
        </header>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status"></div>
          </div>
        ) : (
          <>
            {/* Top Metrics Grid */}
            <div className="row g-4 mb-5">
              {[
                { label: "Total Reports", val: stats.total, color: "#fbbf24" },
                { label: "Resolved", val: stats.resolved, color: "#10B981" },
                { label: "In Progress", val: stats.inProgress, color: "#3b82f6" },
                { label: "Impact Score", val: stats.impactScore, color: "#FFB000", highlight: true }
              ].map((item, i) => (
                <div key={i} className="col-md-3">
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4 rounded-4 border border-secondary border-opacity-10 bg-dark shadow-sm text-center"
                    style={item.highlight ? { border: `1px solid ${item.color}30`, background: `linear-gradient(180deg, #16191C 0%, ${item.color}05 100%)` } : {}}
                  >
                    <div className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2">{item.label}</div>
                    <h2 className="display-6 fw-bold mb-0" style={{ color: item.color }}>{item.val}</h2>
                  </motion.div>
                </div>
              ))}
            </div>

            <div className="row g-4">
              {/* Trend Chart */}
              <div className="col-lg-12">
                <section className="p-4 rounded-4 border border-secondary border-opacity-10 bg-dark shadow-lg">
                  <h5 className="fw-bold text-white mb-4 d-flex align-items-center gap-2">
                    <FiTrendingUp className="text-warning" /> Reporting Activity
                  </h5>
                  <div style={{ height: "300px" }}>
                    <Line 
                      options={commonOptions}
                      data={{
                        labels: Object.keys(stats.dailyCounts),
                        datasets: [{
                          label: "Reports",
                          data: Object.values(stats.dailyCounts),
                          borderColor: "#FFB000",
                          backgroundColor: "rgba(255, 176, 0, 0.1)",
                          fill: true,
                          tension: 0.4
                        }]
                      }} 
                    />
                  </div>
                </section>
              </div>

              {/* Status & Category Charts */}
              <div className="col-lg-6">
                <section className="p-4 rounded-4 border border-secondary border-opacity-10 bg-dark shadow-lg h-100">
                  <h5 className="fw-bold text-white mb-4 d-flex align-items-center gap-2">
                    <FiPieChart className="text-warning" /> Category Distribution
                  </h5>
                  <div style={{ height: "300px" }}>
                    <Pie 
                      data={{
                        labels: Object.keys(stats.categoryCounts),
                        datasets: [{
                          data: Object.values(stats.categoryCounts),
                          backgroundColor: ["#FFB000", "#10B981", "#3b82f6", "#6366f1", "#ec4899"],
                          borderWidth: 0
                        }]
                      }}
                      options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
                    />
                  </div>
                </section>
              </div>

              <div className="col-lg-6">
                <section className="p-4 rounded-4 border border-secondary border-opacity-10 bg-dark shadow-lg h-100">
                  <h5 className="fw-bold text-white mb-4 d-flex align-items-center gap-2">
                    <FiBarChart2 className="text-warning" /> Status Breakdown
                  </h5>
                  <div style={{ height: "300px" }}>
                    <Bar 
                      options={commonOptions}
                      data={{
                        labels: Object.keys(stats.statusCounts),
                        datasets: [{
                          label: "Volume",
                          data: Object.values(stats.statusCounts),
                          backgroundColor: ["#FFB000", "#3b82f6", "#10B981"],
                          borderRadius: 6
                        }]
                      }} 
                    />
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </main>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.15em; }
      `}</style>
    </div>
  );
}

export default CitizenAnalytics;