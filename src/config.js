require("dotenv").config();
const path = require("path");

const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");

module.exports = {
  PORT: process.env.PORT || 3000,
  UPLOAD_DIR,
  PUBLIC_BASE: process.env.PUBLIC_BASE || `http://localhost:${process.env.PORT || 3000}`,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5 MB
  ALLOWED_TYPES: {
    images: {
      dir: "images",
      types: ["image/jpeg", "image/png", "image/gif", "image/webp"],
      extensions: [".jpg", ".jpeg", ".png", ".gif", ".webp"],
    },
    documents: {
      dir: "documents",
      types: ["application/pdf", "text/plain"],
      extensions: [".pdf", ".txt"],
    },
  },
};
