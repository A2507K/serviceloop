const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../models/User");
const authMiddleware = require("../Middleware/AuthMiddleware");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      address,
      profession,
      experience,
      startingPrice,
      location,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const selectedRole = role || "customer";

    if (!["customer", "provider"].includes(selectedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account role",
      });
    }

    if (selectedRole === "provider" && !profession) {
      return res.status(400).json({
        success: false,
        message: "Please select your profession",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: selectedRole,
      phone: phone || "",
      address: address || "",
    };

    if (selectedRole === "provider") {
      userData.profession = profession;
      userData.experience = Number(experience) || 0;
      userData.startingPrice = Number(startingPrice) || 0;
      userData.location = location || "";
      userData.verified = false;
    }

    const user = await User.create(userData);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("REGISTRATION ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Registration failed",
    });
  }
});


// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email?.trim().toLowerCase(),
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});


// GET LOGGED-IN USER PROFILE
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// UPDATE USER PROFILE
router.patch("/me", authMiddleware, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      profession,
      experience,
      startingPrice,
      location,
      availability,
    } = req.body;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      user.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail) {
        return res.status(400).json({
          success: false,
          message: "Email cannot be empty",
        });
      }

      const existingEmail = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: "Email is already registered",
        });
      }

      user.email = normalizedEmail;
    }

    if (phone !== undefined) {
      user.phone = phone.trim();
    }

    if (address !== undefined) {
      user.address = address.trim();
    }

    if (user.role === "provider") {
      if (profession !== undefined) {
        const validProfessions = [
          "Electrician",
          "Plumber",
          "Carpenter",
          "Tailor",
          "Maintenance",
        ];

        if (!validProfessions.includes(profession)) {
          return res.status(400).json({
            success: false,
            message: "Invalid profession",
          });
        }

        user.profession = profession;
      }

      if (experience !== undefined) {
        const value = Number(experience);

        if (!Number.isFinite(value) || value < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid experience",
          });
        }

        user.experience = value;
      }

      if (startingPrice !== undefined) {
        const value = Number(startingPrice);

        if (!Number.isFinite(value) || value < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid starting price",
          });
        }

        user.startingPrice = value;
      }

      if (location !== undefined) {
        user.location = location.trim();
      }

      if (availability !== undefined) {
        const validAvailability = [
          "Available",
          "Busy",
          "Unavailable",
        ];

        if (!validAvailability.includes(availability)) {
          return res.status(400).json({
            success: false,
            message: "Invalid availability status",
          });
        }

        user.availability = availability;
      }
    }

    await user.save();

    const updatedUser = await User.findById(user._id)
      .select("-password");

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// UPDATE SETTINGS
router.patch("/settings", authMiddleware, async (req, res) => {
  try {
    const {
      preferredLocation,
      notifications,
      privacy,
    } = req.body;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (preferredLocation !== undefined) {
      user.preferredLocation = String(preferredLocation).trim();
    }

    if (notifications !== undefined) {
      if (
        typeof notifications.booking !== "undefined" &&
        typeof notifications.booking !== "boolean"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking notification preference",
        });
      }

      if (
        typeof notifications.email !== "undefined" &&
        typeof notifications.email !== "boolean"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid email notification preference",
        });
      }

      if (typeof notifications.booking === "boolean") {
        user.notifications.booking = notifications.booking;
      }

      if (typeof notifications.email === "boolean") {
        user.notifications.email = notifications.email;
      }
    }

    if (privacy !== undefined) {
      if (typeof privacy.profileVisible !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Invalid privacy preference",
        });
      }

      user.privacy.profileVisible = privacy.profileVisible;
    }

    await user.save();

    res.json({
      success: true,
      message: "Settings updated successfully",
      settings: {
        preferredLocation: user.preferredLocation,
        notifications: user.notifications,
        privacy: user.privacy,
      },
    });
  } catch (error) {
    console.error("SETTINGS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ADD SAVED ADDRESS
router.post("/addresses", authMiddleware, async (req, res) => {
  try {
    const { label, address, city, pincode } = req.body;

    if (!address || !address.trim()) {
      return res.status(400).json({
        success: false,
        message: "Address is required",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.savedAddresses.push({
      label: label || "Home",
      address: address.trim(),
      city: city || "",
      pincode: pincode || "",
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "Address saved successfully",
      addresses: user.savedAddresses,
    });
  } catch (error) {
    console.error("ADD ADDRESS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// UPDATE SAVED ADDRESS
router.patch("/addresses/:addressId", authMiddleware, async (req, res) => {
  try {
    const { addressId } = req.params;
    const { label, address, city, pincode } = req.body;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const savedAddress = user.savedAddresses.id(addressId);

    if (!savedAddress) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (label !== undefined) savedAddress.label = label;
    if (address !== undefined) savedAddress.address = address.trim();
    if (city !== undefined) savedAddress.city = city;
    if (pincode !== undefined) savedAddress.pincode = pincode;

    await user.save();

    res.json({
      success: true,
      message: "Address updated successfully",
      addresses: user.savedAddresses,
    });
  } catch (error) {
    console.error("UPDATE ADDRESS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// DELETE SAVED ADDRESS
router.delete("/addresses/:addressId", authMiddleware, async (req, res) => {
  try {
    const { addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const savedAddress = user.savedAddresses.id(addressId);

    if (!savedAddress) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    savedAddress.deleteOne();
    await user.save();

    res.json({
      success: true,
      message: "Address deleted successfully",
      addresses: user.savedAddresses,
    });
  } catch (error) {
    console.error("DELETE ADDRESS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// CHANGE PASSWORD
router.patch("/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Both passwords are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;