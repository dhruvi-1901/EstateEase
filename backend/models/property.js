const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema({
  title:        String,
  address:      String,
  location:     String,
  price:        Number,
  displayPrice: String,
  displayRent:  String,
  bhk:          Number,
  area:         String,
  description:  String,
  category: {
    type: String,
    enum: ["house", "plot", "rental"]
  },
  image:        String,    // main image (first uploaded)
  images:       [String],  // all uploaded images
  owner_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  "user"           // matches your user model name (lowercase)
  },
  landlordName: String,
  documents:    [String],
  status: {
    type:    String,
    enum:    ["pending", "approved", "rejected"],
    default: "pending"
  },
  listed_date: {
    type:    Date,
    default: Date.now
  }
});

// prevents OverwriteModelError
module.exports = mongoose.models.property || mongoose.model("property", propertySchema);