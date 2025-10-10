import { useEffect, useState } from "react";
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
} from "chart.js";
import { Pie, Bar, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement
);

function CitizenAnalytics() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);


  const fetchReports = async () => {
    const getBackendURL = () => {
      const host = window.location.hostname;
      return `http://${host}:5000`;
    };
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
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const total = reports.length;
  const resolved = reports.filter((r) => r.status === "Resolved").length;
  const inProgress = reports.filter((r) => r.status === "In Progress").length;
  // const submitted = reports.filter((r) => r.status === "Submitted").length;
  const impactScore = resolved * 10 + total * 2;

  const categoryCounts = {};
  const statusCounts = { Submitted: 0, "In Progress": 0, Resolved: 0 };
  const dailyCounts = {};

  reports.forEach((r) => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;

    const date = new Date(r.createdAt).toLocaleDateString();
    dailyCounts[date] = (dailyCounts[date] || 0) + 1;
  });

  const pieData = {
    labels: Object.keys(categoryCounts),
    datasets: [
      {
        data: Object.values(categoryCounts),
        backgroundColor: ["#FFB955", "#5D743c", "#4CAF50", "#888", "#2196F3"],
      },
    ],
  };

  const barData = {
    labels: Object.keys(statusCounts),
    datasets: [
      {
        label: "Report Status",
        data: Object.values(statusCounts),
        backgroundColor: ["#FFB955", "#5D743c", "#4CAF50"],
      },
    ],
  };

  const lineData = {
    labels: Object.keys(dailyCounts),
    datasets: [
      {
        label: "Reports Over Time",
        data: Object.values(dailyCounts),
        borderColor: "#FFB955",
        backgroundColor: "rgba(255,185,85,0.2)",
        fill: true,
      },
    ],
  };

  return (
    <>
      <Navbar />
      <div className="container py-5" style={{ backgroundColor: "#1f1f1f", color: "#f0f0f0" }}>
        <h2 className="mb-4 fw-bold" style={{ color: "#FFB955" }}>📊 My Analytics</h2>

        {loading ? (
          <p className="text-white">Loading analytics...</p>
        ) : (
          <>
            <div className="row g-4 mb-4">
              <div className="col-md-3">
                <div className="card text-center bg-dark text-light border-secondary p-3">
                  <h5>Total Reports</h5>
                  <h3>{total}</h3>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center bg-dark text-light border-secondary p-3">
                  <h5>Resolved</h5>
                  <h3>{resolved}</h3>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center bg-dark text-light border-secondary p-3">
                  <h5>In Progress</h5>
                  <h3>{inProgress}</h3>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center bg-dark text-light border-secondary p-3">
                  <h5>Impact Score</h5>
                  <h3>{impactScore}</h3>
                </div>
              </div>
            </div>

            <div className="row g-4">
              <div className="col-md-6">
                <div className="card bg-dark text-light border-secondary p-3">
                  <h5 className="mb-3">📂 Category Breakdown</h5>
                  <Pie data={pieData} />
                </div>
              </div>
              <div className="col-md-6">
                <div className="card bg-dark text-light border-secondary p-3">
                  <h5 className="mb-3">📌 Status Distribution</h5>
                  <Bar data={barData} />
                </div>
              </div>
            </div>

            <div className="card bg-dark text-light border-secondary p-3 mt-4">
              <h5 className="mb-3">📅 Reports Over Time</h5>
              <Line data={lineData} />
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default CitizenAnalytics;