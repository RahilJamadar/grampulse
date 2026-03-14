const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    // Optional: exit process if DB is mandatory
    // process.exit(1); 
  });

const db = mongoose.connection;
// This handles errors that happen AFTER the initial connection
db.on("error", (err) => console.error("MongoDB runtime error:", err));

// Routes
const officerRoutes = require("./routes/officers");
const reportRoutes = require("./routes/reports");
const adminRoutes = require("./routes/admin");

app.use("/api/officers", officerRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api", adminRoutes);

const notificationRoutes = require("./routes/notifications");
app.use("/api", notificationRoutes);

const analyticsRoutes = require("./routes/analytics");
app.use("/api", analyticsRoutes);

const inviteRoutes = require("./routes/invite"); // or correct path
app.use("/api", inviteRoutes);

const panchayatRoutes = require("./routes/panchayats");
app.use("/api/panchayats", panchayatRoutes);


// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});