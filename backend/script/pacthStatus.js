const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect('mongodb+srv://grampulse:grampulse@grampulse.imexvzv.mongodb.net/?retryWrites=true&w=majority&appName=GramPulse', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const reportSchema = new mongoose.Schema({}, { strict: false });
const Report = mongoose.model("Report", reportSchema);

(async () => {
  try {
    const result = await Report.updateMany(
      { status: { $exists: false } },
      { $set: { status: "Submitted" } }
    );
    console.log(`✅ Patched ${result.modifiedCount} reports with missing status`);
  } catch (err) {
    console.error("❌ Error patching reports:", err);
  } finally {
    mongoose.connection.close();
  }
})();