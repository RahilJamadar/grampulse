const mongoose = require("mongoose");

// Define Officer schema and model (required for populate)
const officerSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  role: String,
  panchayatCode: String,
});
mongoose.model("Officer", officerSchema);  // Register the model

// Your existing Report schema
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

const Report = mongoose.model("Report", reportSchema);


async function checkAssignments() {
  try {
    const mongoUri = "mongodb+srv://grampulse:grampulse@grampulse.imexvzv.mongodb.net/?retryWrites=true&w=majority&appName=GramPulse";
    await mongoose.connect(mongoUri);

    const db = mongoose.connection.db;
    console.log("Connected to DB:", db.databaseName);

    const collections = await db.listCollections().toArray();
    console.log("Collections in DB:", collections.map((c) => c.name));

    const reports = await Report.find().populate("assignedTo", "name email role").exec();

    console.log(`Total reports: ${reports.length}`);

    const assignedReports = reports.filter((r) => r.assignedTo);
    const unassignedReports = reports.filter((r) => !r.assignedTo);

    console.log(`Assigned reports: ${assignedReports.length}`);
    console.log(`Unassigned reports: ${unassignedReports.length}`);

    console.log("\n--- Assigned Reports ---");
    assignedReports.forEach((r) => {
      console.log(`Report ID: ${r._id}`);
      console.log(`Title: ${r.title}`);
      console.log(`Assigned To: ${r.assignedTo.name} (${r.assignedTo.email})`);
      console.log(`Status: ${r.status}`);
      console.log("----");
    });

    console.log("\n--- Unassigned Reports ---");
    unassignedReports.forEach((r) => {
      console.log(`Report ID: ${r._id}`);
      console.log(`Title: ${r.title}`);
      console.log(`Status: ${r.status}`);
      console.log("----");
    });

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkAssignments();
