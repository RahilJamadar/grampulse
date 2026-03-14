const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  uid: String,
  panchayatCode: String,
  email: String,
  title: String,
  description: String,
  category: {
    type: String,
    enum: [
      "Garbage",
      "Road Damage",
      "Water Leakage",
      "Harmed Animals",
      "Street Light",
      "Other",
    ],
    required: true,
  },
  imageUrl: String,
  location: {
    lat: Number,
    lng: Number,
  },
  
  // --- NEW AI & LOGIC FIELDS ---
  
  urgencyScore: { 
    type: Number, 
    min: 1, 
    max: 10, 
    default: 1 
  },
  
  isAnimalEmergency: { 
    type: Boolean, 
    default: false 
  },

  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Officer",
  },

  // Expanded status for accountability
  status: {
    type: String,
    enum: [
      "Submitted", 
      "Assigned", 
      "In Progress", 
      "Resolved", 
      "Delayed", 
      "Negligence Flagged"
    ],
    default: "Submitted",
  },

  // Deadline for the officer
  deadline: { 
    type: Date 
  },

  // Field to track if this has been "Exposed" on the social feed
  isPubliclyPosted: { 
    type: Boolean, 
    default: false 
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Report", reportSchema);