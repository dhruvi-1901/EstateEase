const express = require("express");
const router = express.Router();
const User = require("../models/user");
const Property = require("../models/property");

// ===== STATS for dashboard =====
router.get("/stats", async (req, res) => {
  try {
    const totalProperties  = await Property.countDocuments();
    const totalLandlords   = await User.countDocuments({ role: "landlord" });
    const totalUsers       = await User.countDocuments({ role: "buyer" });
    const pendingProperties = await Property.countDocuments({ status: "pending" });
    const pendingLandlords  = await User.countDocuments({ role: "landlord", isApproved: false });
    const houses  = await Property.countDocuments({ category: "house" });
    const plots   = await Property.countDocuments({ category: "plot" });
    const rentals = await Property.countDocuments({ category: "rental" });

    res.json({
      totalProperties,
      totalLandlords,
      totalUsers,
      pendingProperties,
      pendingLandlords,
      houses,
      plots,
      rentals
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== LANDLORDS =====

// GET all landlords — optional ?approved=true/false
router.get("/landlords", async (req, res) => {
  try {
    const filter = { role: "landlord" };
    if (req.query.approved !== undefined) {
      filter.isApproved = req.query.approved === "true";
    }
    const landlords = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(landlords);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH — approve landlord
router.patch("/landlords/:id/approve", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    ).select("-password");
    res.json({ message: "Landlord approved", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH — reject landlord
router.patch("/landlords/:id/reject", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: false },
      { new: true }
    ).select("-password");
    res.json({ message: "Landlord rejected", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== USERS =====

// GET all users
router.get("/users", async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE — remove user
router.delete("/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;