const express = require("express");
const router = express.Router();
const Officer = require("../models/Officer");

// Get all officers for a Panchayat
router.get("/", async (req, res) => {
  const { panchayatCode } = req.query;
  const officers = await Officer.find({ panchayatCode });
  res.json(officers);
});

// Create officer
router.post("/", async (req, res) => {
  const officer = new Officer(req.body);
  await officer.save();
  res.json(officer);
});

// Update officer
router.patch("/:id", async (req, res) => {
  const updated = await Officer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated);
});

// Delete officer
router.delete("/:id", async (req, res) => {
  await Officer.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;