const express = require("express");
const router = express.Router();

const Service = require("../models/Service");
const authMiddleware = require("../Middleware/AuthMiddleware");

// =====================================
// GET ALL ACTIVE SERVICES
// =====================================

router.get("/", async (req, res) => {
  try {
    const services = await Service.find({
      isActive: true,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch services",
      error: error.message,
    });
  }
});

// =====================================
// ADD NEW SERVICE (ADMIN ONLY)
// =====================================

router.post("/", authMiddleware, async (req, res) => {
  try {
    // Check admin permissions
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can add services.",
      });
    }

    const { name, description, category, icon } = req.body;

    // Validate required fields
    if (!name || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, description and category are required.",
      });
    }

    const allowedCategories = [
      "Electrician",
      "Plumber",
      "Carpenter",
      "Tailor",
      "Maintenance",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service category.",
      });
    }

    const service = await Service.create({
      name: name.trim(),
      description: description.trim(),
      category,
      icon: icon || "",
    });

    res.status(201).json({
      success: true,
      message: "Service added successfully.",
      service,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to add service.",
      error: error.message,
    });
  }
});

module.exports = router;
