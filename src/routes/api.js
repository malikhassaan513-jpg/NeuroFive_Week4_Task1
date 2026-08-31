const express = require("express");
const uploadMiddleware = require("../middleware/upload");
const { validateProductId } = require("../middleware/helpers");
const controller = require("../controllers/uploadController");

const router = express.Router();

// Upload a file linked to a product
router.post(
  "/products/:id/uploads/:kind",
  validateProductId,
  uploadMiddleware,
  controller.uploadFile
);

// Upload a standalone file (not linked to any product)
router.post(
  "/uploads/:kind",
  uploadMiddleware,
  controller.uploadFile
);

// Get one product (shows linked files)
router.get("/products/:id", validateProductId, controller.getProduct);

// List all products
router.get("/products", controller.listProducts);

// Create a product to attach files to
router.post("/products", controller.createProduct);

// List all uploaded files
router.get("/files", controller.listFiles);

module.exports = router;
