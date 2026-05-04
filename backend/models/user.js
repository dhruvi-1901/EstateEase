const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: { type: String, required: true },
  phone: String,
  address: String,
  city: String,
  role: { 
    type: String, 
    enum: ["buyer", "landlord", "admin"]
  },
  reraNumber:    String,
  reraState:     String,
  panNumber:     String,
  aadhaarNumber: String,
  license_no:    String,
  documents:     [String],
  isApproved:    { type: Boolean, default: false },
  isRejected:    { type: Boolean, default: false },
  createdAt:     { type: Date, default: Date.now }
});

module.exports = mongoose.models.user || mongoose.model("user", userSchema);