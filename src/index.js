const express = require("express");
const path = require("path");
const { PORT, UPLOAD_DIR } = require("./config");
const apiRoutes = require("./routes/api");
const { success } = require("./utils/response");
const { AppError } = require("./utils/errors");
const { failure } = require("./utils/response");

const app = express();

app.use(express.json());

// Serve uploaded files publicly
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "1d" }));

app.get("/", (req, res) => {
  return success(res, {
    message: "NeuroFive Week 4 Task 1 - File Upload API",
    endpoints: [
      "POST /api/products/:id/uploads/images     (multipart 'file', linked to product)",
      "POST /api/products/:id/uploads/documents  (multipart 'file', linked to product)",
      "POST /api/uploads/:kind                   (standalone upload, kind=images|documents)",
      "GET  /api/products                        (list products + linked files)",
      "GET  /api/products/:id                    (get product + linked files)",
      "GET  /api/files                           (list all uploaded files)",
    ],
    allowed_images: ["jpg", "jpeg", "png", "gif", "webp"],
    allowed_documents: ["pdf", "txt"],
    size_limit: "5 MB",
  });
});

app.use("/api", apiRoutes);

app.use((req, res) => {
  return failure(res, 404, "NOT_FOUND", `Route ${req.method} ${req.path} not found.`);
});

app.use((err, req, res, next) => {
  if (err instanceof AppError) {
    return failure(res, err.status, err.code, err.message, err.details);
  }
  console.error("Unhandled error:", err);
  return failure(res, 500, "INTERNAL_ERROR", "Something went wrong on the server.");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Public uploads server from ${UPLOAD_DIR}`);
});
