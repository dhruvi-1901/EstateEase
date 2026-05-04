const express  = require("express");
const router   = express.Router();
const Request  = require("../models/request");
const Property = require("../models/property");

// POST — buyer sends contact request
router.post("/", async (req, res) => {
  try {
    const { propertyId, buyerName, buyerEmail, buyerPhone, message } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: "Property not found" });

    const request = new Request({
      propertyId,
      propertyTitle: property.title,
      landlordId:    property.owner_id,
      buyerName,
      buyerEmail,
      buyerPhone,
      message
    });

    await request.save();
    res.json({ message: "Request sent successfully", request });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET — landlord gets all their contact requests
router.get("/landlord/:landlordId", async (req, res) => {
  try {
    const requests = await Request.find({ landlordId: req.params.landlordId })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH — mark request as read
router.patch("/:id/read", async (req, res) => {
  try {
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json({ message: "Marked as read", request });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;