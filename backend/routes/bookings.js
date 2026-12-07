const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Booking = require("../models/Booking");
const User = require("../models/User");
const authMiddleware = require("../Middleware/AuthMiddleware");

// ==========================================
// COMMON HELPERS
// ==========================================

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

const serverError = (res, error, message) => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    message,
  });
};

// ==========================================
// CREATE BOOKING - CUSTOMERS ONLY
// ==========================================

router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can create bookings.",
      });
    }

    const {
      professionalId,
      service,
      date,
      time,
      location,
      description = "",
    } = req.body;

    if (
      typeof professionalId !== "string" ||
      !validId(professionalId) ||
      typeof service !== "string" ||
      !service.trim() ||
      typeof date !== "string" ||
      !date.trim() ||
      typeof time !== "string" ||
      !time.trim() ||
      typeof location !== "string" ||
      !location.trim() ||
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid booking details.",
      });
    }

    if (
      service.trim().length > 100 ||
      time.trim().length > 50 ||
      location.trim().length > 300 ||
      description.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more booking fields exceed the allowed length.",
      });
    }

    const bookingDate = new Date(date);

    if (
      Number.isNaN(bookingDate.getTime()) ||
      bookingDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a future date.",
      });
    }

    const professional = await User.findOne({
      _id: professionalId,
      role: "provider",
    });

    if (!professional) {
      return res.status(404).json({
        success: false,
        message: "Professional not found.",
      });
    }

    if (
      professional.verification?.status !== "Approved" ||
      professional.verified !== true
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only book verified professionals.",
      });
    }

    if (professional.privacy?.profileVisible === false) {
      return res.status(403).json({
        success: false,
        message: "This professional is unavailable for booking.",
      });
    }

    if (professional.availability !== "Available") {
      return res.status(400).json({
        success: false,
        message: "This professional is currently unavailable.",
      });
    }

    if (
      !Number.isFinite(professional.startingPrice) ||
      professional.startingPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "This professional's service price is invalid.",
      });
    }

    const booking = await Booking.create({
      customer: req.user.userId,
      professional: professional._id,
      service: service.trim(),
      date: bookingDate,
      time: time.trim(),
      location: location.trim(),
      description: description.trim(),
      price: professional.startingPrice,
    });

    return res.status(201).json({
      success: true,
      message: "Booking request submitted successfully!",
      booking,
    });
  } catch (error) {
    return serverError(res, error, "Failed to create booking.");
  }
});

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

router.get("/dashboard-stats", authMiddleware, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "customer") {
      filter.customer = req.user.userId;
    } else if (req.user.role === "provider") {
      filter.professional = req.user.userId;
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these statistics.",
      });
    }

    const [
      totalBookings,
      completedBookings,
      pendingBookings,
    ] = await Promise.all([
      Booking.countDocuments(filter),
      Booking.countDocuments({
        ...filter,
        status: "Completed",
      }),
      Booking.countDocuments({
        ...filter,
        status: "Pending",
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalBookings,
        completedBookings,
        pendingBookings,
        savedServices: 0,
      },
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch dashboard statistics.");
  }
});

// ==========================================
// GET CUSTOMER / PROVIDER BOOKINGS
// ==========================================

router.get("/my-bookings", authMiddleware, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "customer") {
      filter.customer = req.user.userId;
    } else if (req.user.role === "provider") {
      filter.professional = req.user.userId;
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these bookings.",
      });
    }

    const bookings = await Booking.find(filter)
      .populate("customer", "name email phone image")
      .populate("professional", "name profession location image")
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

// ==========================================
// PROVIDER - ACCEPT BOOKING
// ==========================================

router.patch("/:id/accept", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only providers can accept bookings.",
      });
    }

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        professional: req.user.userId,
        status: "Pending",
      },
      {
        $set: { status: "Accepted" },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Pending booking not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking accepted successfully!",
      booking,
    });
  } catch (error) {
    return serverError(res, error, "Failed to accept booking.");
  }
});

// ==========================================
// PROVIDER - REJECT BOOKING
// ==========================================

router.patch("/:id/reject", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only providers can reject bookings.",
      });
    }

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        professional: req.user.userId,
        status: "Pending",
      },
      {
        $set: { status: "Cancelled" },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Pending booking not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking rejected successfully!",
      booking,
    });
  } catch (error) {
    return serverError(res, error, "Failed to reject booking.");
  }
});

// ==========================================
// PROVIDER - COMPLETE BOOKING
// ==========================================

router.patch("/:id/complete", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only providers can complete bookings.",
      });
    }

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        professional: req.user.userId,
        status: { $in: ["Accepted", "Confirmed"] },
      },
      {
        $set: { status: "Completed" },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Accepted booking not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking marked as completed!",
      booking,
    });
  } catch (error) {
    return serverError(res, error, "Failed to complete booking.");
  }
});

// ==========================================
// CUSTOMER - CANCEL BOOKING
// ==========================================

router.patch("/:id/cancel", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can cancel bookings.",
      });
    }

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        customer: req.user.userId,
        status: { $nin: ["Completed", "Cancelled"] },
      },
      {
        $set: { status: "Cancelled" },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or cannot be cancelled.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully.",
      booking,
    });
  } catch (error) {
    return serverError(res, error, "Failed to cancel booking.");
  }
});

// ==========================================
// PROVIDER - EARNINGS & JOB HISTORY
// ==========================================

router.get("/provider-earnings", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only providers can view earnings.",
      });
    }

    const providerId = req.user.userId;

    const completedBookings = await Booking.find({
      professional: providerId,
      status: "Completed",
    })
      .populate("customer", "name")
      .sort({ createdAt: -1 });

    const upcomingBookings = await Booking.find({
      professional: providerId,
      status: { $in: ["Accepted", "Confirmed"] },
    });

    const totalEarnings = completedBookings.reduce(
      (total, booking) => total + booking.price,
      0
    );

    const upcomingEarnings = upcomingBookings.reduce(
      (total, booking) => total + booking.price,
      0
    );

    const monthlyEarnings = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();

      date.setDate(1);
      date.setHours(0, 0, 0, 0);
      date.setMonth(date.getMonth() - i);

      const month = date.getMonth();
      const year = date.getFullYear();

      const amount = completedBookings
        .filter((booking) => {
          const bookingDate = new Date(booking.date);

          return (
            bookingDate.getMonth() === month &&
            bookingDate.getFullYear() === year
          );
        })
        .reduce((total, booking) => total + booking.price, 0);

      monthlyEarnings.push({
        month: date.toLocaleString("en-IN", {
          month: "short",
        }),
        year,
        amount,
      });
    }

    return res.status(200).json({
      success: true,
      earnings: {
        totalEarnings,
        upcomingEarnings,
        completedJobs: completedBookings.length,
        upcomingJobs: upcomingBookings.length,
        monthlyEarnings,
        transactions: completedBookings,
      },
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch provider earnings.");
  }
});

// ==========================================
// CUSTOMER - SUBMIT PROFESSIONAL REVIEW
// Existing API retained; no separate review UI required.
// ==========================================

router.post("/:id/review", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can submit reviews.",
      });
    }

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const { rating, comment } = req.body;

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (
      typeof comment !== "string" ||
      !comment.trim() ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a review of up to 1000 characters.",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        customer: req.user.userId,
        status: "Completed",
        "review.submittedAt": { $exists: false },
      },
      {
        $set: {
          "review.rating": numericRating,
          "review.comment": comment.trim(),
          "review.submittedAt": new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found, already reviewed, or not completed.",
      });
    }

    const ratingStats = await Booking.aggregate([
      {
        $match: {
          professional: booking.professional,
          "review.rating": { $gte: 1 },
        },
      },
      {
        $group: {
          _id: "$professional",
          averageRating: { $avg: "$review.rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (ratingStats.length > 0) {
      await User.findOneAndUpdate(
        {
          _id: booking.professional,
          role: "provider",
        },
        {
          $set: {
            rating:
              Math.round(ratingStats[0].averageRating * 10) / 10,
            reviewsCount: ratingStats[0].totalReviews,
          },
        }
      );
    }

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully!",
      review: booking.review,
      rating: ratingStats[0]?.averageRating || 0,
      reviewsCount: ratingStats[0]?.totalReviews || 0,
    });
  } catch (error) {
    return serverError(res, error, "Failed to submit review.");
  }
});

// ==========================================
// CUSTOMER - REPORT A BOOKING DISPUTE
// ==========================================

router.post("/:id/dispute", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can report disputes.",
      });
    }

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const { reason, description } = req.body;

    const allowedReasons = [
      "Poor Service",
      "Payment Issue",
      "Professional Did Not Arrive",
      "Incomplete Work",
      "Unprofessional Behaviour",
      "Other",
    ];

    if (!allowedReasons.includes(reason)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid dispute reason.",
      });
    }

    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid description (maximum 2000 characters).",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        customer: req.user.userId,
        status: { $nin: ["Pending", "Cancelled"] },
        "dispute.isReported": { $ne: true },
      },
      {
        $set: {
          "dispute.isReported": true,
          "dispute.reason": reason,
          "dispute.description": description.trim(),
          "dispute.status": "Open",
          "dispute.reportedAt": new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message:
          "Booking not found, not eligible for a dispute, or a dispute has already been reported.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Your dispute has been submitted successfully.",
      dispute: booking.dispute,
    });
  } catch (error) {
    return serverError(res, error, "Failed to submit dispute.");
  }
});

// ==========================================
// CUSTOMER - VIEW MY DISPUTES
// ==========================================

router.get("/my-disputes", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can view their disputes.",
      });
    }

    const bookings = await Booking.find({
      customer: req.user.userId,
      "dispute.isReported": true,
    })
      .populate("professional", "name profession image")
      .select("bookingId service date price status dispute createdAt")
      .sort({ "dispute.reportedAt": -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      disputes: bookings,
    });
  } catch (error) {
    return serverError(res, error, "Failed to fetch disputes.");
  }
});
module.exports = router;