const express = require("express");
const router = express.Router();
const AdminMeta = require("../models/AdminMeta");

// GET /api/panchayats
router.get("/", async (req, res) => {
  try {
    const codes = await AdminMeta.distinct("panchayatCode");
    res.json(codes);
  } catch (err) {
    console.error("Failed to fetch panchayat codes:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
