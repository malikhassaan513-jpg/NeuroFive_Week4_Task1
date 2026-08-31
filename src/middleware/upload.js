const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const {
  UPLOAD_DIR,
  MAX_FILE_SIZE,
  ALLOWED_TYPES,
} = require("../config");
const { AppError } = require("../utils/errors");

function ensureTypeDir(kind) {
  const dir = path.join(UPLOAD_DIR, ALLOWED_TYPES[kind].dir);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const kind = req.params.kind === "documents" ? "documents" : "images";
    cb(null, ensureTypeDir(kind));
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${uuidv4()}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const kind = req.params.kind === "documents" ? "documents" : "images";
  const rules = ALLOWED_TYPES[kind];
  const ext = path.extname(file.originalname).toLowerCase();

  if (!rules.types.includes(file.mimetype) && !rules.extensions.includes(ext)) {
    return cb(
      new AppError(
        400,
        "INVALID_FILE_TYPE",
        `Invalid file type. Allowed: ${rules.extensions.join(", ")}.`
      )
    );
  }

  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
  // eslint-disable-next-line no-unused-vars
}).single("file");

function uploadMiddleware(req, res, next) {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res
            .status(400)
            .json({
              success: false,
              data: null,
              error: {
                code: "FILE_TOO_LARGE",
                message: `File exceeds the ${Math.floor(MAX_FILE_SIZE / (1024 * 1024))} MB size limit.`,
              },
            });
        }
        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          return res.status(400).json({
            success: false,
            data: null,
            error: {
              code: "FILE_REQUIRED",
              message: "A file is required in the 'file' field.",
            },
          });
        }
        return res.status(400).json({
          success: false,
          data: null,
          error: { code: "UPLOAD_ERROR", message: err.message },
        });
      }
      if (err instanceof AppError) {
        return res.status(err.status).json({
          success: false,
          data: null,
          error: { code: err.code, message: err.message },
        });
      }
      return res.status(400).json({
        success: false,
        data: null,
        error: { code: "UPLOAD_ERROR", message: "Upload failed." },
      });
    }
    if (!req.file) {
      return res.status(400).json({
        success: false,
        data: null,
        error: { code: "FILE_REQUIRED", message: "A file is required in the 'file' field." },
      });
    }
    return next();
  });
}

module.exports = uploadMiddleware;
