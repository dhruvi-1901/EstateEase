const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema({
    customerName: String,
    carModel: String,
    date: Date,
    reminder_sent: { type: Boolean, default: false }
});

module.exports = mongoose.model("Visit", visitSchema);
