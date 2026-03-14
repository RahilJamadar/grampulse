const mongoose = require("mongoose");
require("dotenv").config();

// Define Schema locally so we don't have to worry about file paths
const AdminMetaSchema = new mongoose.Schema({
  uid: String,
  email: String,
  panchayatCode: String,
});

const AdminMeta = mongoose.model("AdminMeta", AdminMetaSchema);

async function fixAdmin() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect('mongodb+srv://grampulse:grampulse@grampulse.imexvzv.mongodb.net/grampulse?retryWrites=true&w=majority');
    
    // CONFIGURATION: Update these three values!
    const targetEmail = "rahiljamadar175@gmail.com"; 
    const firebaseUID = "AKNB2sO8eMTYjRPIfEuhELaSTlx2"; // From your console error
    const code = "p1"; // Replace with your actual Panchayat Code (e.g., 'Verna')

    console.log(`Searching for admin with email: ${targetEmail}...`);

    const updatedAdmin = await AdminMeta.findOneAndUpdate(
      { email: targetEmail },
      { 
        uid: firebaseUID,
        panchayatCode: code 
      },
      { upsert: true, new: true } // Creates it if it doesn't exist
    );

    console.log("------------------------------------------");
    console.log("✅ SUCCESS: Admin record updated!");
    console.log("UID:", updatedAdmin.uid);
    console.log("Email:", updatedAdmin.email);
    console.log("Panchayat Code:", updatedAdmin.panchayatCode);
    console.log("------------------------------------------");

    process.exit(0);
  } catch (error) {
    console.error("❌ ERROR:", error.message);
    process.exit(1);
  }
}

fixAdmin();