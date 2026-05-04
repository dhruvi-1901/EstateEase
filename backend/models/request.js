const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  propertyId:    { type: mongoose.Schema.Types.ObjectId, ref: "Property" },
  propertyTitle: String,
  landlordId:    { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  buyerName:     String,
  buyerEmail:    String,
  buyerPhone:    String,
  message:       String,
  isRead:        { type: Boolean, default: false },
  createdAt:     { type: Date,    default: Date.now }
});

module.exports = mongoose.model("Request", requestSchema);