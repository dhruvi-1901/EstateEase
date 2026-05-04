const multer = require("multer");
const path   = require("path");
const fs     = require("fs");

// use absolute paths so it works regardless of where node is run from
const baseDir = path.join(__dirname, "..", "uploads");

// create all needed folders
["documents", "images", "videos"].forEach(dir => {
  const full = path.join(baseDir, dir);
  if (!fs.existsSync(full)) {
    fs.mkdirSync(full, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // route documents to documents/, images/videos to images/
    if (file.mimetype.startsWith("video/")) {
      cb(null, path.join(baseDir, "videos"));
    } else if (file.fieldname === "documents") {
      cb(null, path.join(baseDir, "documents"));
    } else {
      cb(null, path.join(baseDir, "images"));
    }
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, unique);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = [".pdf", ".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov", ".avi", ".webm"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} not allowed`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }  // 100MB max
});

module.exports = upload;