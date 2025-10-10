
const express = require("express");
const router = express.Router();
const Report = require("../models/Report");

router.get("/analytics/summary", async (req, res) => {
  try {
    const { panchayatCode } = req.query;
    const reports = await Report.find({ panchayatCode });

    const summary = {
      total: reports.length,
      statusCounts: {
        Submitted: reports.filter(r => r.status === "Submitted").length,
        InProgress: reports.filter(r => r.status === "In Progress").length,
        Resolved: reports.filter(r => r.status === "Resolved").length,
      },
      categoryCounts: reports.reduce((acc, r) => {
        acc[r.category] = (acc[r.category] || 0) + 1;
        return acc;
      }, {}),
      reportsByDate: [],
    };

    // Group by date + category
    const dateMap = {};
    reports.forEach((r) => {
      const date = new Date(r.createdAt).toISOString().split("T")[0];
      const key = `${date}-${r.category}`;
      if (!dateMap[key]) {
        dateMap[key] = { date, category: r.category, count: 0 };
      }
      dateMap[key].count += 1;
    });

    summary.reportsByDate = Object.values(dateMap);

    res.json(summary);
  } catch (err) {
    console.error("Analytics error:", err);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

module.exports = router;

module.exports = router;