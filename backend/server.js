const express  = require("express");
const mongoose = require("mongoose");
const dotenv   = require("dotenv");
const cors     = require("cors");
const path     = require("path");

dotenv.config();

const app = express();

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());

// serve all uploaded files (documents, images, videos)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

console.log("Loaded MONGO_URI:", process.env.MONGO_URI);

// ===== MONGODB =====
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ===== ROUTES =====
const visitRoutes         = require("./routes/routes");
const userRoutes          = require("./routes/users");
const visitScheduleRoutes = require("./routes/visits");
const propertiesRouter    = require("./routes/properties");
const adminRouter         = require("./routes/admin");
const requestRoutes       = require("./routes/requests");

app.use("/visits",     visitRoutes);
app.use("/users",      userRoutes);
app.use("/schedule",   visitScheduleRoutes);
app.use("/properties", propertiesRouter);
app.use("/admin",      adminRouter);
app.use("/requests",   requestRoutes);

// ===== TEST ROUTE =====
app.get("/", (req, res) => {
  res.send("EstateEase API Running");
});

// ===== GLOBAL ERROR HANDLER =====
// catches multer errors and any other middleware crashes
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err.message);
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

// ===== START SERVER =====
const PORT = process.env.PORT || 5500;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});