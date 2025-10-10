const { MongoClient } = require("mongodb");

const uri = "mongodb+srv://grampulse:grampulse@grampulse.imexvzv.mongodb.net/?retryWrites=true&w=majority&appName=GramPulse";
const client = new MongoClient(uri);

const uid = "J6RfrFji8PhwkZs2qapgeGccvDH3";

async function checkReports() {
  try {
    await client.connect();
    const db = client.db("grampulse"); // Replace with your DB name
    const collection = db.collection("reports"); // Replace with your collection name

    const reports = await collection.find({ uid }).sort({ createdAt: -1 }).toArray();

    if (reports.length === 0) {
      console.log("No reports found for this UID.");
    } else {
      console.log(`Found ${reports.length} reports:\n`);
      reports.forEach((r, i) => {
        console.log(`Report ${i + 1}:`);
        console.log(`  Title     : ${r.title}`);
        console.log(`  Category  : ${r.category}`);
        console.log(`  Status    : ${r.status}`);
        console.log(`  Submitted : ${new Date(r.createdAt).toLocaleString()}`);
        console.log(`  Location  : ${r.location?.lat}, ${r.location?.lng}`);
        console.log(`  Image URL : ${r.imageUrl || "None"}`);
        console.log(`  email : ${r.email || "None"}`);

        console.log("--------------------------------------------------");
      });
    }
  } catch (err) {
    console.error("❌ Error fetching reports:", err);
  } finally {
    await client.close();
  }
}

checkReports();