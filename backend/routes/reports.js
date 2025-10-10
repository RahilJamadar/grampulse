const express = require("express");
const router = express.Router();
const Report = require("../models/Report");
const { sendStatusUpdateEmail } = require("../utils/mailer");

// GET /api/reports
router.get("/", async (req, res) => {
  try {
    const { email, uid, panchayatCode } = req.query;

    if (!email && !uid && !panchayatCode) {
      return res.status(400).json({ error: "Missing query parameter" });
    }

    const query = {
      $or: [
        ...(email ? [{ email: { $regex: `^${email}$`, $options: "i" } }] : []),
        ...(uid ? [{ uid }] : []),
        ...(panchayatCode ? [{ panchayatCode }] : []),
      ],
    };

    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .populate("assignedTo", "name email role"); // Ensure full officer info

    res.json(reports);
  } catch (err) {
    console.error("Error fetching reports:", err);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

// POST /api/reports
router.post("/", async (req, res) => {
  try {
    const report = new Report({ ...req.body, status: "Submitted" });
    await report.save();
    res.status(201).json({ success: true });
  } catch (err) {
    console.error("Error saving report:", err);
    res.status(500).json({ error: "Failed to save report" });
  }
});

// PATCH /api/reports/:id
router.patch("/:id", async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: "Report not found" });

    const { assignedTo, status } = req.body;
    const originalStatus = report.status;

    // 🧹 Unassign officer
    if (assignedTo === null) {
      report.assignedTo = null;
      if (status) report.status = status;
      await report.save();
      await report.populate("assignedTo", "name email role");

      // 📧 Send status update email
      if (
        status &&
        status !== originalStatus &&
        report.email &&
        typeof report.email === "string" &&
        report.email.includes("@")
      ) {
        await sendStatusUpdateEmail(report.email, report.title, status);
      }

      return res.json(report);
    }

    // 🔒 Prevent reassignment to a different officer
    if (
      report.assignedTo &&
      assignedTo &&
      report.assignedTo.toString() !== assignedTo
    ) {
      return res
        .status(400)
        .json({ error: "Report already assigned to an officer" });
    }

    // ✅ Assign or update status
    if (assignedTo) report.assignedTo = assignedTo;
    if (status) report.status = status;

    await report.save();
    await report.populate("assignedTo", "name email role");

    // 📧 Email if status changed
    if (
      status &&
      status !== originalStatus &&
      report.email &&
      typeof report.email === "string" &&
      report.email.includes("@")
    ) {
      await sendStatusUpdateEmail(report.email, report.title, status);
    }

    res.json(report);
  } catch (err) {
    console.error("Error updating report:", err);
    res.status(500).json({ error: "Failed to update report" });
  }
});

// PATCH /api/reports/backfill-panchayat
router.patch("/backfill-panchayat", async (req, res) => {
  const { panchayatCode } = req.body;
  try {
    const result = await Report.updateMany(
      { panchayatCode: { $exists: false } },
      { $set: { panchayatCode } }
    );
    res.json({ success: true, updated: result.modifiedCount });
  } catch (err) {
    console.error("Error backfilling:", err);
    res.status(500).json({ error: "Failed to backfill" });
  }
});

// PATCH /api/reports/assign-email
router.patch("/assign-email", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Missing email in request body" });
    }

    const result = await Report.updateMany(
      { email: { $exists: false } },
      { $set: { email } }
    );

    res.json({ success: true, updated: result.modifiedCount });
  } catch (err) {
    console.error("Error assigning email:", err);
    res.status(500).json({ error: "Failed to assign email" });
  }
});

module.exports = router;
