const express = require("express");
const router = express.Router();
const Visit = require("../models/Visit"); // your schema

//Add a record
router.post("/add", async (req, res) => {
    try {
        const visit = new Visit(req.body);
        await visit.save();
        res.json({ status: "success", visit });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


//Get all records
router.get("/", async (req, res) => {
    try {
        const visits = await Visit.find();
        res.json(visits);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Update a record
router.put("/:id", async (req, res) => {
    try {
        const updated = await Visit.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


//Delete a record
router.delete("/:id", async (req, res) => {
    try {
        await Visit.findByIdAndDelete(req.params.id);
        res.json({ status: "deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
//Export the Router
module.exports = router;
