const { MongoClient } = require("mongodb");

const uri = "mongodb+srv://grampulse:grampulse@grampulse.imexvzv.mongodb.net/?retryWrites=true&w=majority&appName=GramPulse"; // Replace with your actual MongoDB URI
const client = new MongoClient(uri);

const uid = "J6RfrFji8PhwkZs2qapgeGccvDH3";

const reports = [
  {
    title: "Overflowing Garbage Bin",
    description: "Garbage bin near Vasco market is overflowing for 3 days.",
    category: "Garbage",
    location: { lat: 15.3969, lng: 73.8156 },
    imageUrl: "https://images.unsplash.com/photo-1587300003388-59208cc962cb",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Illegal Parking at Railway Station",
    description: "Cars blocking pedestrian path near Vasco railway station.",
    category: "Illegal Parking",
    location: { lat: 15.3985, lng: 73.8212 },
    imageUrl: "https://images.unsplash.com/photo-1604066867775-43f48e0ae1b3",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Noise Disturbance from Bar",
    description: "Loud music past midnight near Dabolim junction.",
    category: "Noise",
    location: { lat: 15.3852, lng: 73.8411 },
    imageUrl: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Unattended Construction Waste",
    description: "Debris dumped near Dabolim airport road.",
    category: "Garbage",
    location: { lat: 15.3867, lng: 73.8429 },
    imageUrl: "https://images.unsplash.com/photo-1581090700227-1e7e8f1a3f5b",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Blocked Drainage",
    description: "Drain near Vasco bus stand is clogged and flooding.",
    category: "Other",
    location: { lat: 15.3972, lng: 73.8143 },
    imageUrl: "https://images.unsplash.com/photo-1597007510030-5e1b1f9c6c5f",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Broken Streetlight",
    description: "Streetlight near Dabolim circle not working for a week.",
    category: "Other",
    location: { lat: 15.3841, lng: 73.8395 },
    imageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
];

async function seedReports() {
  try {
    await client.connect();
    const db = client.db("grampulse"); // Replace with your DB name
    const collection = db.collection("reports"); // Replace with your collection name

    const enrichedReports = reports.map((r) => ({
      uid,
      ...r,
      status: "Submitted",
    }));

    const result = await collection.insertMany(enrichedReports);
    console.log(`✅ Inserted ${result.insertedCount} reports`);
  } catch (err) {
    console.error("❌ Error inserting reports:", err);
  } finally {
    await client.close();
  }
}

seedReports();