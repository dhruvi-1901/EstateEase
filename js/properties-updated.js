const express  = require("express");
const router   = express.Router();
const Property = require("../models/Property");
const User     = require("../models/User");
const upload   = require("../middleware/upload");

// GET all properties — optional ?status= ?category=
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.status)   filter.status   = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    const props = await Property.find(filter).sort({ listed_date: -1 });
    res.json(props);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET landlord's own properties
router.get("/my", async (req, res) => {
  try {
    const ownerId = req.headers["user-id"];
    if (!ownerId) return res.status(401).json({ message: "Unauthorized" });
    const props = await Property.find({ owner_id: ownerId }).sort({ listed_date: -1 });
    res.json(props);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single property
router.get("/:id", async (req, res) => {
  try {
    const prop = await Property.findById(req.params.id);
    if (!prop) return res.status(404).json({ message: "Not found" });
    res.json(prop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — landlord submits new listing (with image upload)
router.post("/", upload.array("images", 5), async (req, res) => {
  try {
    const user  = await User.findById(req.body.owner_id);
    const images = req.files
      ? req.files.map(f => `/uploads/documents/${f.filename}`)
      : [];

    const prop = new Property({
      ...req.body,
      image:        images[0] || "",
      images,
      landlordName: user ? user.name : req.body.landlordName || "Unknown",
      status:       "pending"
    });

    await prop.save();
    res.json({ message: "Property submitted for review", property: prop });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT — landlord updates their own listing
router.put("/:id", async (req, res) => {
  try {
    const ownerId = req.headers["user-id"];
    const prop    = await Property.findOne({ _id: req.params.id, owner_id: ownerId });
    if (!prop) return res.status(403).json({ message: "Not authorized" });

    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      { ...req.body, status: "pending" }, // re-submit for review after edit
      { new: true }
    );
    res.json({ message: "Property updated", property: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH — admin approves
router.patch("/:id/approve", async (req, res) => {
  try {
    const prop = await Property.findByIdAndUpdate(
      req.params.id, { status: "approved" }, { new: true }
    );
    res.json({ message: "Property approved", property: prop });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH — admin rejects
router.patch("/:id/reject", async (req, res) => {
  try {
    const prop = await Property.findByIdAndUpdate(
      req.params.id, { status: "rejected" }, { new: true }
    );
    res.json({ message: "Property rejected", property: prop });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const ownerId = req.headers["user-id"];
    const prop    = await Property.findOne({ _id: req.params.id });
    if (!prop) return res.status(404).json({ message: "Not found" });
    // allow landlord or admin (no user-id = admin call)
    if (ownerId && prop.owner_id.toString() !== ownerId) {
      return res.status(403).json({ message: "Not authorized" });
    }
    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: "Property deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;