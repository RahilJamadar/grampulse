const express = require("express");
const router = express.Router();
const AdminMeta = require("../models/AdminMeta");

// POST /api/admin-meta
router.post("/admin-meta", async (req, res) => {
  const { uid, email, panchayatCode } = req.body;
  try {
    await AdminMeta.create({ uid, email, panchayatCode });
    res.status(200).json({ success: true });
  } catch (err) {
    console.error("Error saving admin meta:", err);
    res.status(500).json({ error: "Failed to save metadata" });
  }
});

// GET /api/admin-meta?uid=abc123
router.get("/admin-meta", async (req, res) => {
  const { uid } = req.query;
  try {
    const meta = await AdminMeta.findOne({ uid });
    if (!meta) return res.status(404).json({ error: "Not found" });
    res.json(meta);
  } catch (err) {
    console.error("Error fetching admin meta:", err);
    res.status(500).json({ error: "Failed to fetch metadata" });
  }
});

module.exports = router;