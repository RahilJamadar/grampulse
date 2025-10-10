const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  uid: String,
  panchayatCode: String,
  email: String,
  title: String,
  description: String,
  category: String,
  imageUrl: String,
  location: {
    lat: Number,
    lng: Number,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Officer",
  },
  status: {
    type: String,
    enum: ["Submitted", "In Progress", "Resolved"],
    default: "Submitted",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Report", reportSchema);