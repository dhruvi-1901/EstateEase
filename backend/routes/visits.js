const express = require("express");
const router = express.Router();
const Visit = require("../models/Visit");

// Schedule a visit
router.post("/schedule", async (req, res) => {
  try {
    const visit = new Visit(req.body);
    await visit.save();
    res.json({ status: "success", visit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
