const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../Middleware/AuthMiddleware");
const upload = require("../Middleware/upload");

// =====================================
// PROVIDER ACCESS CHECK
// =====================================

const providerOnly = (req, res, next) => {
  if (req.user.role !== "provider") {
    return res.status(403).json({
      success: false,
      message: "Only providers can access this feature.",
    });
  }

  next();
};

// =====================================
// COMMON ERROR HANDLER
// =====================================

const serverError = (res, error, message) => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    message,
  });
};

// =====================================
// ESCAPE REGULAR EXPRESSION
// =====================================

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// =====================================
// GET VERIFIED PROFESSIONALS
// SUPPORTS LOCATION AND PROFESSION SEARCH
// =====================================

router.get("/", async (req, res) => {
  try {
    const { location, profession, search } = req.query;

    const filter = {
      role: "provider",
      verified: true,
      "verification.status": "Approved",
      "privacy.profileVisible": { $ne: false },
    };

    // Location-based filtering
    if (location && location.trim()) {
      filter.location = {
        $regex: escapeRegex(location.trim()),
        $options: "i",
      };
    }

    // Profession filtering
    if (profession && profession.trim()) {
      filter.profession = {
        $regex: escapeRegex(profession.trim()),
        $options: "i",
      };
    }

    // Name or profession search
    if (search && search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { name: searchRegex },
        { profession: searchRegex },
        { location: searchRegex },
      ];
    }

    const professionals = await User.find(filter)
      .select(
        "-password -verification.identityDocument -verification.skillDocument -verification.adminRemarks"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: professionals.length,
      filters: {
        location: location || "",
        profession: profession || "",
        search: search || "",
      },
      professionals,
    });
  } catch (error) {
    return serverError(
      res,
      error,
      "Failed to fetch professionals."
    );
  }
});

// =====================================
// UPLOAD PROFILE IMAGE
// =====================================

router.post(
  "/upload-image",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select an image.",
        });
      }

      const user = await User.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      user.image = req.file.path;

      await user.save();

      return res.status(200).json({
        success: true,
        message: "Profile image uploaded successfully!",
        image: user.image,
      });
    } catch (error) {
      return serverError(
        res,
        error,
        "Image upload failed."
      );
    }
  }
);

// =====================================
// UPLOAD PROVIDER VERIFICATION DOCUMENTS
// =====================================

router.post(
  "/verification-documents",
  authMiddleware,
  providerOnly,
  upload.fields([
    { name: "identityDocument", maxCount: 1 },
    { name: "skillDocument", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const identityDocument =
        req.files?.identityDocument?.[0];

      const skillDocument =
        req.files?.skillDocument?.[0];

      if (!identityDocument || !skillDocument) {
        return res.status(400).json({
          success: false,
          message:
            "Please upload both identity proof and skill certificate.",
        });
      }

      const user = await User.findOne({
        _id: req.user.userId,
        role: "provider",
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Provider account not found.",
        });
      }

      if (user.verification?.status === "Approved") {
        return res.status(400).json({
          success: false,
          message: "Your account is already verified.",
        });
      }

      if (user.verification?.status === "Pending") {
        return res.status(400).json({
          success: false,
          message:
            "Your documents are already under review.",
        });
      }

      user.verification.status = "Pending";
      user.verification.identityDocument =
        identityDocument.path;
      user.verification.skillDocument =
        skillDocument.path;
      user.verification.adminRemarks = "";
      user.verification.submittedAt = new Date();
      user.verification.reviewedAt = null;

      user.verified = false;

      await user.save();

      return res.status(200).json({
        success: true,
        message:
          "Verification documents submitted successfully!",
        verification: {
          status: user.verification.status,
          submittedAt: user.verification.submittedAt,
        },
      });
    } catch (error) {
      return serverError(
        res,
        error,
        "Document upload failed."
      );
    }
  }
);

module.exports = router;
