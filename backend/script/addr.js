const { MongoClient } = require("mongodb");

const uri = "mongodb+srv://grampulse:grampulse@grampulse.imexvzv.mongodb.net/?retryWrites=true&w=majority&appName=GramPulse";
const client = new MongoClient(uri);

const email = "rahiljamadar87@gmail.com";
const uid = "J6RfrFji8PhwkZs2qapgeGccvDH3";

async function updateAllReports() {
  try {
    await client.connect();
    const db = client.db("grampulse");
    const collection = db.collection("reports");

    const result = await collection.updateMany(
      {}, // Match all documents
      { $set: { email, uid } }
    );

    console.log(`✅ Updated ${result.modifiedCount} reports with email and UID`);
  } catch (err) {
    console.error("❌ Error updating reports:", err);
  } finally {
    await client.close();
  }
}

updateAllReports();