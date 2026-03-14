import { useEffect, useState, useCallback, useMemo } from "react";
import { Pie, Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  TimeScale,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import 'chartjs-adapter-date-fns';
import AdminNavbar from "./AdminNavbar";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import { motion } from "framer-motion";
import { FiTrendingUp, FiPieChart, FiBarChart2, FiFilter, FiCalendar } from "react-icons/fi";

import "react-datepicker/dist/react-datepicker.css";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  TimeScale,
  Tooltip,
  Legend,
  Filler
);

function AdminAnalytics() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("All");

  const panchayatCode = localStorage.getItem("panchayatCode");

  const getBackendURL = useCallback(() => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch(`${getBackendURL()}/api/analytics/summary?panchayatCode=${panchayatCode}`);
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error("Analytics fetch error:", err);
      toast.error("Failed to load analytics data");
    } finally {
      setLoading(false);
    }
  }, [getBackendURL, panchayatCode]);

  useEffect(() => {
    if (panchayatCode) {
      fetchAnalytics();
    } else {
      toast.error("Missing Panchayat Authorization");
    }
  }, [panchayatCode, fetchAnalytics]);

  // Memoized Chart Data to prevent unnecessary re-renders
  const filteredTrendData = useMemo(() => {
    if (!summary?.reportsByDate) return [];
    return summary.reportsByDate
      .filter((r) => {
        const created = new Date(r.date);
        const matchDate = (!startDate || created >= startDate) && (!endDate || created <= endDate);
        const matchCat = categoryFilter === "All" || r.category === categoryFilter;
        return matchDate && matchCat;
      })
      .map((r) => ({
        x: r.date,
        y: r.count,
      }));
  }, [summary, startDate, endDate, categoryFilter]);

  const uniqueCategories = useMemo(() => {
    if (!summary?.reportsByDate) return ["All"];
    return ["All", ...new Set(summary.reportsByDate.map((r) => r.category).filter(Boolean))];
  }, [summary]);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-dark">
        <div className="spinner-border text-warning" role="status"></div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="min-vh-100 bg-dark text-center py-5">
        <h3 className="text-danger">Analytics Engine Offline</h3>
      </div>
    );
  }

  const { total = 0, statusCounts = {}, categoryCounts = {} } = summary;

  return (
    <div className="min-vh-100 pb-5" style={{ backgroundColor: "#0F1113", color: "#E2E8F0", fontFamily: "'Inter', sans-serif" }}>
      <AdminNavbar />
      
      <div className="container-fluid px-lg-5 py-4">
        <header className="mb-5">
          <h2 className="fw-bold text-white mb-1">Intelligence & Insights</h2>
          <p className="text-secondary small">Data-driven analysis of civic performance for {panchayatCode}</p>
        </header>

        {/* Top Level Metrics */}
        <div className="row g-4 mb-5 text-center">
          <div className="col-md-3">
            <motion.div whileHover={{ scale: 1.02 }} className="p-4 rounded-4 bg-dark border border-secondary border-opacity-25 shadow-sm">
              <div className="x-small fw-bold text-warning text-uppercase tracking-widest mb-2">Total Volume</div>
              <h2 className="display-6 fw-bold text-white mb-0">{total}</h2>
            </motion.div>
          </div>
          {Object.entries(statusCounts).map(([status, count], idx) => (
            <div className="col-md-3" key={status}>
              <motion.div whileHover={{ scale: 1.02 }} className="p-4 rounded-4 bg-dark border border-secondary border-opacity-10 shadow-sm">
                <div className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-2">{status}</div>
                <h2 className="display-6 fw-bold text-white mb-0" style={{ color: idx === 1 ? '#10B981' : '#E2E8F0' }}>{count}</h2>
              </motion.div>
            </div>
          ))}
        </div>

        {/* Filter Section */}
        <section className="p-4 rounded-4 mb-5 border border-secondary border-opacity-10" style={{ backgroundColor: "#16191C" }}>
          <div className="d-flex align-items-center gap-2 mb-4 text-warning">
            <FiFilter /> <span className="small fw-bold text-uppercase tracking-widest">Trend Logic Filters</span>
          </div>
          <div className="row g-3 align-items-end">
            <div className="col-md-3">
              <label className="x-small text-secondary fw-bold mb-2 uppercase tracking-wider">Focus Category</label>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="form-select bg-dark text-white border-secondary border-opacity-25 py-2">
                {uniqueCategories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="x-small text-secondary fw-bold mb-2 uppercase tracking-wider">Start Observation</label>
              <div className="position-relative">
                <FiCalendar className="position-absolute top-50 translate-middle-y ms-2 text-secondary" style={{ zIndex: 1 }} />
                <DatePicker selected={startDate} onChange={(date) => setStartDate(date)} className="form-control bg-dark text-white border-secondary border-opacity-25 ps-5 py-2 w-100" placeholderText="YYYY-MM-DD" />
              </div>
            </div>
            <div className="col-md-3">
              <label className="x-small text-secondary fw-bold mb-2 uppercase tracking-wider">End Observation</label>
              <div className="position-relative">
                <FiCalendar className="position-absolute top-50 translate-middle-y ms-2 text-secondary" style={{ zIndex: 1 }} />
                <DatePicker selected={endDate} onChange={(date) => setEndDate(date)} className="form-control bg-dark text-white border-secondary border-opacity-25 ps-5 py-2 w-100" placeholderText="YYYY-MM-DD" />
              </div>
            </div>
            <div className="col-md-3">
              <button className="btn btn-outline-secondary w-100 py-2" onClick={() => { setStartDate(null); setEndDate(null); setCategoryFilter("All"); }}>Reset Observation</button>
            </div>
          </div>
        </section>

        {/* Charts Grid */}
        <div className="row g-4">
          <div className="col-lg-12">
            <div className="p-4 rounded-4 border border-secondary border-opacity-10 bg-dark shadow-lg">
              <h5 className="fw-bold text-white mb-4 d-flex align-items-center gap-2"><FiTrendingUp className="text-warning" /> Temporal Volume Trend</h5>
              <div style={{ height: "350px" }}>
                <Line
                  data={{
                    datasets: [{
                      label: "Report Volume",
                      data: filteredTrendData,
                      borderColor: "#FFB000",
                      backgroundColor: "rgba(255, 176, 0, 0.1)",
                      fill: true,
                      tension: 0.4,
                      pointRadius: 4,
                      pointBackgroundColor: "#FFB000"
                    }],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      x: { type: "time", time: { unit: "day" }, ticks: { color: "#71717a" }, grid: { display: false } },
                      y: { beginAtZero: true, ticks: { color: "#71717a" }, grid: { color: "#27272a" } },
                    },
                    plugins: { legend: { display: false } }
                  }}
                />
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="p-4 rounded-4 border border-secondary border-opacity-10 bg-dark h-100 shadow-lg">
              <h5 className="fw-bold text-white mb-4 d-flex align-items-center gap-2"><FiPieChart className="text-warning" /> Resolution Lifecycle</h5>
              <Pie
                data={{
                  labels: Object.keys(statusCounts),
                  datasets: [{
                    data: Object.values(statusCounts),
                    backgroundColor: ["#FFB000", "#10B981", "#3F3F46"],
                    borderColor: "#18181B",
                    borderWidth: 2
                  }],
                }}
                options={{
                  plugins: {
                    legend: { position: 'bottom', labels: { color: "#A1A1AA", padding: 20 } }
                  }
                }}
              />
            </div>
          </div>

          <div className="col-lg-7">
            <div className="p-4 rounded-4 border border-secondary border-opacity-10 bg-dark h-100 shadow-lg">
              <h5 className="fw-bold text-white mb-4 d-flex align-items-center gap-2"><FiBarChart2 className="text-warning" /> Segment Distribution</h5>
              <Bar
                data={{
                  labels: Object.keys(categoryCounts),
                  datasets: [{
                    label: "Category Density",
                    data: Object.values(categoryCounts),
                    backgroundColor: "rgba(255, 176, 0, 0.8)",
                    borderRadius: 6
                  }],
                }}
                options={{
                  responsive: true,
                  scales: {
                    y: { beginAtZero: true, ticks: { color: "#71717a" }, grid: { color: "#27272a" } },
                    x: { ticks: { color: "#71717a" }, grid: { display: false } },
                  },
                  plugins: { legend: { display: false } }
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .x-small { font-size: 0.7rem; }
        .uppercase { text-transform: uppercase; }
        .tracking-widest { letter-spacing: 0.15em; }
        .form-select, .form-control { border-radius: 8px; font-size: 0.85rem; padding: 0.6rem 1rem; }
        .form-select:focus, .form-control:focus { box-shadow: none; border-color: #FFB000; background-color: #000 !important; color: #fff !important; }
      `}</style>
    </div>
  );
}

export default AdminAnalytics;