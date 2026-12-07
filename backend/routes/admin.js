const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const User = require("../models/User");
const Booking = require("../models/Booking");
const authMiddleware = require("../Middleware/AuthMiddleware");

// =====================================
// ADMIN ACCESS CHECK
// =====================================

const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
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
// ADMIN DASHBOARD STATISTICS
// =====================================

router.get("/stats", authMiddleware, adminOnly, async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalProviders,
      verifiedProviders,
      pendingProviders,
      totalBookings,
      pendingBookings,
      completedBookings,
      rejectedProviders,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "provider" }),
      User.countDocuments({
        role: "provider",
        verified: true,
        "verification.status": "Approved",
      }),
      User.countDocuments({
        role: "provider",
        "verification.status": "Pending",
      }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "Pending" }),
      Booking.countDocuments({ status: "Completed" }),
      User.countDocuments({
        role: "provider",
        "verification.status": "Rejected",
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCustomers,
        totalProviders,
        verifiedProviders,
        pendingProviders,
        rejectedProviders,
        totalBookings,
        pendingBookings,
        completedBookings,
      },
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch dashboard statistics.");
  }
});

// =====================================
// GET ALL USERS
// =====================================

router.get("/users", authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch users.");
  }
});

// =====================================
// GET ALL PROVIDERS
// =====================================

router.get("/providers", authMiddleware, adminOnly, async (req, res) => {
  try {
    const providers = await User.find({ role: "provider" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      providers,
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch providers.");
  }
});

// =====================================
// GET PENDING VERIFICATION REQUESTS
// =====================================

router.get(
  "/providers/verification-requests",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const providers = await User.find({
        role: "provider",
        "verification.status": "Pending",
      })
        .select("-password")
        .sort({ "verification.submittedAt": -1 });

      return res.status(200).json({
        success: true,
        count: providers.length,
        providers,
      });
    } catch (error) {
      return serverError(
        res,
        error,
        "Failed to fetch verification requests."
      );
    }
  }
);

// =====================================
// APPROVE OR REJECT PROVIDER
// =====================================

router.patch(
  "/providers/:id/verification",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const { status, adminRemarks, verified } = req.body;

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid provider ID.",
        });
      }

      let finalStatus = status;

      // Backward compatibility with existing frontend
      if (!finalStatus && typeof verified === "boolean") {
        finalStatus = verified ? "Approved" : "Rejected";
      }

      if (!["Approved", "Rejected"].includes(finalStatus)) {
        return res.status(400).json({
          success: false,
          message: "Status must be Approved or Rejected.",
        });
      }

      if (
        adminRemarks !== undefined &&
        (typeof adminRemarks !== "string" ||
          adminRemarks.length > 1000)
      ) {
        return res.status(400).json({
          success: false,
          message: "Admin remarks must be text under 1000 characters.",
        });
      }

      const provider = await User.findOne({
        _id: req.params.id,
        role: "provider",
      });

      if (!provider) {
        return res.status(404).json({
          success: false,
          message: "Provider not found.",
        });
      }

      // Only submitted verification requests can be reviewed.
      if (provider.verification?.status !== "Pending") {
        return res.status(400).json({
          success: false,
          message: "This provider has no pending verification request.",
        });
      }

      // Both documents are mandatory for approval.
      if (
        finalStatus === "Approved" &&
        (!provider.verification.identityDocument ||
          !provider.verification.skillDocument)
      ) {
        return res.status(400).json({
          success: false,
          message: "Both identity and skill documents are required.",
        });
      }

      provider.verification.status = finalStatus;
      provider.verification.adminRemarks =
        adminRemarks?.trim() || "";
      provider.verification.reviewedAt = new Date();

      provider.verified = finalStatus === "Approved";

      await provider.save();

      return res.status(200).json({
        success: true,
        message:
          finalStatus === "Approved"
            ? "Provider approved successfully."
            : "Provider rejected successfully.",
        provider: {
          id: provider._id,
          name: provider.name,
          verified: provider.verified,
          verification: provider.verification,
        },
      });
    } catch (error) {
      return serverError(res, error, "Failed to update provider verification.");
    }
  }
);

// =====================================
// GET ALL BOOKINGS
// =====================================

router.get("/bookings", authMiddleware, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("customer", "name email phone")
      .populate("professional", "name email phone profession")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch bookings.");
  }
});

// =====================================
// UPDATE BOOKING STATUS
// =====================================

router.patch(
  "/bookings/:id/status",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const { status } = req.body;

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking ID.",
        });
      }

      const allowedTransitions = {
        Pending: ["Accepted", "Cancelled"],
        Accepted: ["Confirmed", "Completed", "Cancelled"],
        Confirmed: ["Completed", "Cancelled"],
        Completed: [],
        Cancelled: [],
      };

      const validStatuses = Object.keys(allowedTransitions);

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status.",
        });
      }

      const booking = await Booking.findById(req.params.id);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found.",
        });
      }

      const allowedNextStatuses =
        allowedTransitions[booking.status] || [];

      if (!allowedNextStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Cannot change booking from ${booking.status} to ${status}.`,
        });
      }

      booking.status = status;
      await booking.save();

      return res.status(200).json({
        success: true,
        message: "Booking status updated successfully.",
        booking,
      });
    } catch (error) {
      return serverError(res, error, "Failed to update booking status.");
    }
  }
);

// =====================================
// GET ALL REPORTED DISPUTES
// =====================================

router.get("/disputes", authMiddleware, adminOnly, async (req, res) => {
  try {
    const disputes = await Booking.find({
      "dispute.isReported": true,
    })
      .populate("customer", "name email phone")
      .populate("professional", "name email phone profession")
      .populate("dispute.reviewedBy", "name email")
      .sort({ "dispute.reportedAt": -1 });

    const summary = {
      total: disputes.length,
      open: disputes.filter((b) => b.dispute.status === "Open").length,
      underReview: disputes.filter(
        (b) => b.dispute.status === "Under Review"
      ).length,
      resolved: disputes.filter(
        (b) => b.dispute.status === "Resolved"
      ).length,
      rejected: disputes.filter(
        (b) => b.dispute.status === "Rejected"
      ).length,
    };

    return res.status(200).json({
      success: true,
      summary,
      count: disputes.length,
      disputes,
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch disputes.");
  }
});

// =====================================
// ADMIN - UPDATE DISPUTE STATUS
// =====================================

router.patch(
  "/disputes/:id",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const { status, adminResponse } = req.body;

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking ID.",
        });
      }

      const allowedStatuses = [
        "Under Review",
        "Resolved",
        "Rejected",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid dispute status.",
        });
      }

      if (
        adminResponse !== undefined &&
        (typeof adminResponse !== "string" ||
          adminResponse.trim().length > 2000)
      ) {
        return res.status(400).json({
          success: false,
          message: "Admin response must be text under 2000 characters.",
        });
      }

      if (
        ["Resolved", "Rejected"].includes(status) &&
        (!adminResponse || !adminResponse.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide an admin response before closing a dispute.",
        });
      }

      const booking = await Booking.findOne({
        _id: req.params.id,
        "dispute.isReported": true,
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Reported dispute not found.",
        });
      }

      const currentStatus = booking.dispute.status;

      const allowedTransitions = {
        Open: ["Under Review", "Resolved", "Rejected"],
        "Under Review": ["Resolved", "Rejected"],
        Resolved: [],
        Rejected: [],
      };

      if (
        !allowedTransitions[currentStatus]?.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: `Cannot change dispute from ${currentStatus} to ${status}.`,
        });
      }

      booking.dispute.status = status;
      booking.dispute.adminResponse =
        adminResponse?.trim() ||
        booking.dispute.adminResponse ||
        "";

      booking.dispute.reviewedBy = req.user.userId;

      if (status === "Resolved" || status === "Rejected") {
        booking.dispute.resolvedAt = new Date();
      }

      await booking.save();

      return res.status(200).json({
        success: true,
        message: `Dispute ${status.toLowerCase()} successfully.`,
        dispute: booking.dispute,
      });
    } catch (error) {
      return serverError(res, error, "Failed to update dispute.");
    }
  }
);

module.exports = router;