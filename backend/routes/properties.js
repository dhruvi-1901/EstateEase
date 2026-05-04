const express    = require("express");
const router     = express.Router();
const mongoose   = require("mongoose");
const Property   = require("../models/property");
const User       = require("../models/user");
const upload     = require("../middleware/upload");

// GET all properties — optional ?status= ?category= filters
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.status)   filter.status   = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    const props = await Property.find(filter).sort({ listed_date: -1 });
    res.json(props);
  } catch (err) {
    console.error("GET /properties error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET landlord's own properties
router.get("/my", async (req, res) => {
  try {
    const ownerId = req.headers["user-id"];
    if (!ownerId) return res.status(401).json({ message: "Unauthorized" });
    const props = await Property.find({ owner_id: ownerId })
      .sort({ listed_date: -1 });
    res.json(props);
  } catch (err) {
    console.error("GET /properties/my error:", err.message);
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
    console.error("GET /properties/:id error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST — landlord submits new listing
router.post("/", upload.array("images", 10), async (req, res) => {
  console.log("--- POST /properties hit ---");
  console.log("BODY:", req.body);
  console.log("FILES:", req.files ? req.files.length : 0);

  try {
    const {
      title, location, address, price,
      displayPrice, displayRent,
      category, bhk, area, description,
      owner_id, landlordName
    } = req.body;

    // validate required fields
    if (!title) return res.status(400).json({ message: "Title is required" });
    if (!category) return res.status(400).json({ message: "Category is required" });
    if (!price) return res.status(400).json({ message: "Price is required" });
    if (!owner_id) return res.status(400).json({ message: "Owner ID is required" });

    // safely convert owner_id string to ObjectId
    if (!mongoose.Types.ObjectId.isValid(owner_id)) {
      return res.status(400).json({ message: "Invalid owner ID format" });
    }
    const ownerId = new mongoose.Types.ObjectId(owner_id);

    // collect uploaded image paths
    const images = req.files
      ? req.files.map(f => `/uploads/images/${f.filename}`)
      : [];

    // get landlord name from DB if not provided
    let lName = landlordName;
    if (!lName) {
      const user = await User.findById(ownerId);
      lName = user ? user.name : "Unknown";
    }

    const prop = new Property({
      title,
      location:     location     || "",
      address:      address      || location || "",
      price:        Number(price),
      displayPrice: displayPrice || "",
      displayRent:  displayRent  || "",
      category,
      bhk:          bhk  ? Number(bhk)  : undefined,
      area:         area || "",
      description:  description  || "",
      image:        images[0]    || "",
      images,
      owner_id:     ownerId,
      landlordName: lName,
      status:       "pending"
    });

    await prop.save();
    console.log("Property saved:", prop._id);
    res.json({ message: "Property submitted for review", property: prop });

  } catch (err) {
    console.error("POST /properties error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// PUT — landlord updates their listing
router.put("/:id", async (req, res) => {
  try {
    const ownerId = req.headers["user-id"];
    const prop    = await Property.findOne({
      _id:      req.params.id,
      owner_id: ownerId
    });
    if (!prop) return res.status(403).json({ message: "Not authorized" });

    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      { ...req.body, status: "pending" },
      { new: true }
    );
    res.json({ message: "Property updated", property: updated });
  } catch (err) {
    console.error("PUT /properties/:id error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// PATCH — admin approves
router.patch("/:id/approve", async (req, res) => {
  try {
    const prop = await Property.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );
    res.json({ message: "Property approved", property: prop });
  } catch (err) {
    console.error("PATCH approve error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// PATCH — admin rejects
router.patch("/:id/reject", async (req, res) => {
  try {
    const prop = await Property.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );
    res.json({ message: "Property rejected", property: prop });
  } catch (err) {
    console.error("PATCH reject error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const ownerId = req.headers["user-id"];
    const prop    = await Property.findById(req.params.id);
    if (!prop) return res.status(404).json({ message: "Not found" });

    if (ownerId && prop.owner_id.toString() !== ownerId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: "Property deleted" });
  } catch (err) {
    console.error("DELETE /properties/:id error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;