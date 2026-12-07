const multer = require("multer");
const path = require("path");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

// =====================================
// ALLOWED FILE FORMATS
// =====================================

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const allowedExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
];

// =====================================
// CLOUDINARY STORAGE
// =====================================

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "serviceloop",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    resource_type: "image",
  },
});

// =====================================
// FILE VALIDATION
// =====================================

const fileFilter = (req, file, cb) => {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  if (
    !allowedMimeTypes.includes(file.mimetype) ||
    !allowedExtensions.includes(extension)
  ) {
    const error = new Error(
      "Invalid file type. Only JPG, JPEG, PNG and WEBP images are allowed."
    );

    error.code = "INVALID_FILE_TYPE";

    return cb(error);
  }

  cb(null, true);
};

// =====================================
// MULTER CONFIGURATION
// =====================================

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 2,
    fields: 10,
    parts: 15,
  },
});

// =====================================
// UPLOAD ERROR HANDLER
// =====================================

const handleUploadError = (error, req, res, next) => {
  if (!error) {
    return next();
  }

  console.error("File upload error:", error.message);

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File size must not exceed 5 MB.",
      });
    }

    if (
      error.code === "LIMIT_FILE_COUNT" ||
      error.code === "LIMIT_UNEXPECTED_FILE"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid number or field name of uploaded files.",
      });
    }

    return res.status(400).json({
      success: false,
      message: "File upload limit exceeded.",
    });
  }

  if (error.code === "INVALID_FILE_TYPE") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "File upload failed. Please try again.",
  });
};

module.exports = upload;
module.exports.handleUploadError = handleUploadError;