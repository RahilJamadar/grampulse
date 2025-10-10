import { useEffect, useState } from "react";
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
} from "chart.js";
import 'chartjs-adapter-date-fns';
import AdminNavbar from "./AdminNavbar";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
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
  Legend
);

function AdminAnalytics() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("All");

  const panchayatCode = localStorage.getItem("panchayatCode");

  const getBackendURL = () => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
  };

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch(`${getBackendURL()}/api/analytics/summary?panchayatCode=${panchayatCode}`);
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error("Analytics fetch error:", err);
        toast.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };

    if (panchayatCode) fetchAnalytics();
    else toast.error("Missing Panchayat Code");
  }, [panchayatCode]);

  if (loading) return <div className="text-center text-light p-5">Loading analytics...</div>;
  if (!summary) return <div className="text-center text-danger p-5">No analytics available</div>;

  const {
    total = 0,
    statusCounts = {},
    categoryCounts = {},
    reportsByDate = [],
  } = summary;

  // Filtered time-series data
  const filteredTrendData = reportsByDate
    .filter((r) => {
      const created = new Date(r.date);
      if (startDate && created < startDate) return false;
      if (endDate && created > endDate) return false;
      if (categoryFilter !== "All" && r.category !== categoryFilter) return false;
      return true;
    })
    .map((r) => ({
      x: r.date,
      y: r.count,
    }));

  const uniqueCategories = ["All", ...new Set(reportsByDate.map((r) => r.category).filter(Boolean))];

  return (
    <div style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0", minHeight: "100vh" }}>
      <AdminNavbar />
      <div className="flex-grow-1 p-4">
        <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>📊 Admin Analytics</h2>

        {/* Summary Cards */}
        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div className="card bg-dark text-light border-secondary">
              <div className="card-body">
                <h5 className="card-title">Total Reports</h5>
                <p className="fs-3 fw-bold text-warning">{total}</p>
              </div>
            </div>
          </div>
          {Object.entries(statusCounts).map(([status, count]) => (
            <div className="col-md-4" key={status}>
              <div className="card bg-dark text-light border-secondary">
                <div className="card-body">
                  <h5 className="card-title">{status}</h5>
                  <p className="fs-3 fw-bold text-info">{count}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters for Line Chart */}
        <div className="d-flex flex-wrap gap-4 align-items-center mb-4">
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

        {/* Charts */}
        <div className="row g-4">
          <div className="col-md-12">
            <div className="card bg-dark text-light border-secondary p-3">
              <h5 className="text-warning mb-3">📈 Issue Trend Over Time</h5>
              <Line
                data={{
                  datasets: [
                    {
                      label: "Reports",
                      data: filteredTrendData,
                      borderColor: "#FFB955",
                      backgroundColor: "rgba(255, 185, 85, 0.2)",
                      tension: 0.3,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  scales: {
                    x: {
                      type: "time",
                      time: {
                        unit: "day",
                      },
                      ticks: { color: "#ccc" },
                      grid: { color: "#333" },
                    },
                    y: {
                      beginAtZero: true,
                      ticks: { color: "#ccc" },
                      grid: { color: "#333" },
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="col-md-6">
            <div className="card bg-dark text-light border-secondary p-3">
              <h5 className="text-warning mb-3">🥧 Status Breakdown</h5>
              <Pie
                data={{
                  labels: Object.keys(statusCounts),
                  datasets: [{
                    data: Object.values(statusCounts),
                    backgroundColor: ["#FFB955", "#5D743c", "#333"],
                  }],
                }}
              />
            </div>
          </div>

          <div className="col-md-6">
            <div className="card bg-dark text-light border-secondary p-3">
              <h5 className="text-warning mb-3">📊 Category Distribution</h5>
              <Bar
                data={{
                  labels: Object.keys(categoryCounts),
                  datasets: [{
                    label: "Reports",
                    data: Object.values(categoryCounts),
                    backgroundColor: "#FFB955",
                  }],
                }}
                options={{
                  scales: {
                    y: { beginAtZero: true, ticks: { color: "#ccc" }, grid: { color: "#333" } },
                    x: { ticks: { color: "#ccc" }, grid: { color: "#333" } },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAnalytics;