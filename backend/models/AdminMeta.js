// models/AdminMeta.js
const mongoose = require("mongoose");

const AdminMetaSchema = new mongoose.Schema({
  uid: String,
  email: String,
  panchayatCode: String,
});

module.exports = mongoose.model("AdminMeta", AdminMetaSchema);