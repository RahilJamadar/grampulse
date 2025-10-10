const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => console.log("✅ Connected to MongoDB"));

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