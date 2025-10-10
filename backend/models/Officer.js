const mongoose = require("mongoose");

const officerSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  role: String,
  panchayatCode: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Officer", officerSchema);