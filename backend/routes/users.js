const express  = require("express");
const router   = express.Router();
const bcrypt   = require("bcryptjs");
const User     = require("../models/user");     // fixed: capital U
const upload   = require("../middleware/upload");

// ===== SIGNUP =====
router.post("/signup", upload.array("documents", 5), async (req, res) => {
  try {
    const {
      name, email, password, role,
      phone, address,
      reraNumber, reraState,
      panNumber, aadhaarNumber,
      license_no
    } = req.body;

    // check duplicate email
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // collect uploaded file paths
    const documents = req.files
      ? req.files.map(f => `/uploads/documents/${f.filename}`)
      : [];

    // hash password
    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password:      hashed,
      role,
      phone,
      address,
      reraNumber,
      reraState,
      panNumber,
      aadhaarNumber,
      license_no,
      documents,
      isApproved: false,
      isRejected: false
    });

    await user.save();

    res.json({ message: "Account created successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== LOGIN =====
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // compare hashed password
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // block landlord if not approved yet
    if (user.role === "landlord" && !user.isApproved) {
      return res.status(403).json({
        message: "Your account is pending admin approval"
      });
    }

    // return safe user object — no password
    res.json({
      message: "Login successful",
      user: {
        _id:        user._id,
        name:       user.name,
        email:      user.email,
        role:       user.role,
        phone:      user.phone,
        address:    user.address,
        isApproved: user.isApproved
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== GET PROFILE =====
router.get("/profile", async (req, res) => {
  try {
    const userId = req.headers["user-id"];
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== UPDATE PROFILE =====
router.put("/profile", async (req, res) => {
  try {
    const userId = req.headers["user-id"];
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { name, phone, address } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { name, phone, address },
      { new: true }
    ).select("-password");

    res.json({ message: "Profile updated", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;