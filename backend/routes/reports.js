const express = require("express");
const router = express.Router();
const Report = require("../models/Report");
const User = require("../models/Officer"); // Added User model to get officer details
const axios = require("axios");
const { 
  sendStatusUpdateEmail, 
  sendVetAlertEmail, 
  sendAssignmentEmail 
} = require("../utils/mailer");

// Helper: AI Urgency Scoring via OpenRouter
const getAiUrgencyScore = async (title, description, category) => {
  try {
    const systemPrompt = `Analyze this civic issue and provide an urgency score from 1 to 10. 
    1 = minor (pothole), 10 = critical emergency (harmed animal, flood). 
    Return ONLY the number. Context: ${title}, ${category}, ${description}`;

    const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
      model: "google/gemini-2.0-flash-001",
      messages: [{ role: "user", content: systemPrompt }]
    }, {
      headers: { 
        "Authorization": `Bearer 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`,
        "Content-Type": "application/json"
      }
    });
    
    const score = parseInt(response.data.choices[0].message.content.trim());
    return isNaN(score) ? 5 : score;
  } catch (err) {
    console.error("AI Urgency Scoring Error:", err);
    return 5; 
  }
};

// GET /api/reports
router.get("/", async (req, res) => {
  try {
    const { email, uid, panchayatCode } = req.query;
    const query = {};

    if (email || uid || panchayatCode) {
      query.$or = [
        ...(email ? [{ email: { $regex: `^${email}$`, $options: "i" } }] : []),
        ...(uid ? [{ uid }] : []),
        ...(panchayatCode ? [{ panchayatCode }] : []),
      ];
    }

    const reports = await Report.find(query)
      .sort({ urgencyScore: -1, createdAt: -1 })
      .populate("assignedTo", "name email role");

    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

// POST /api/reports
router.post("/", async (req, res) => {
  try {
    const { title, description, category, location } = req.body;
    
    const urgency = await getAiUrgencyScore(title, description, category);
    const isAnimalEmergency = category === "Harmed Animals";

    const report = new Report({ 
      ...req.body, 
      status: "Submitted",
      urgencyScore: urgency,
      isAnimalEmergency: isAnimalEmergency
    });

    await report.save();

    if (isAnimalEmergency && sendVetAlertEmail) {
      await sendVetAlertEmail(location, title, description);
    }

    res.status(201).json({ success: true, urgencyScore: urgency });
  } catch (err) {
    console.error("Error saving report:", err);
    res.status(500).json({ error: "Failed to save report" });
  }
});

// PATCH /api/reports/:id (The Critical Update)
router.patch("/:id", async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: "Report not found" });

    const { assignedTo, status } = req.body;
    const originalStatus = report.status;

    // 1. Logic: If a NEW officer is being assigned
    if (assignedTo && String(assignedTo) !== String(report.assignedTo)) {
      const officer = await User.findById(assignedTo);
      
      if (officer) {
        // Calculate dynamic deadline
        const hours = report.urgencyScore > 7 ? 24 : 72;
        report.deadline = new Date(Date.now() + hours * 60 * 60 * 1000);
        report.status = "Assigned";
        report.assignedTo = assignedTo;

        // 📧 SEND EMAIL TO OFFICER
        await sendAssignmentEmail(officer.email, officer.name, report);
      }
    }

    // 2. Logic: Handle Unassignment
    if (assignedTo === null) {
      report.assignedTo = null;
      report.deadline = null;
    }

    // 3. Update generic status if provided
    if (status) report.status = status;

    await report.save();
    await report.populate("assignedTo", "name email role");

    // 4. 📧 Send status update email to the Citizen/User
    if (status && status !== originalStatus && report.email?.includes("@")) {
      await sendStatusUpdateEmail(report.email, report.title, status);
    }

    res.json(report);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Failed to update report" });
  }
});

// Admin Maintenance
router.patch("/backfill-panchayat", async (req, res) => {
  const { panchayatCode } = req.body;
  try {
    const result = await Report.updateMany(
      { panchayatCode: { $exists: false } },
      { $set: { panchayatCode } }
    );
    res.json({ success: true, updated: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: "Failed to backfill" });
  }
});

module.exports = router;