const mongoose = require("mongoose");
const crypto = require("crypto");

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      immutable: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    professional: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    service: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    date: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return value instanceof Date && !isNaN(value.getTime());
        },
        message: "Please provide a valid booking date.",
      },
    },

    time: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    location: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 300,
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isFinite,
        message: "Price must be a valid number.",
      },
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },

    review: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },

      comment: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: "",
      },

      submittedAt: {
        type: Date,
      },
    },

    // DISPUTE MANAGEMENT
    dispute: {
      isReported: {
        type: Boolean,
        default: false,
      },

      reason: {
        type: String,
        enum: [
          "Poor Service",
          "Payment Issue",
          "Professional Did Not Arrive",
          "Incomplete Work",
          "Unprofessional Behaviour",
          "Other",
        ],
      },

      description: {
        type: String,
        trim: true,
        maxlength: 2000,
      },

      status: {
        type: String,
        enum: ["Open", "Under Review", "Resolved", "Rejected"],
        default: "Open",
      },

      adminResponse: {
        type: String,
        trim: true,
        maxlength: 2000,
        default: "",
      },

      reportedAt: {
        type: Date,
      },

      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      resolvedAt: {
        type: Date,
      },
    },
  },
  { timestamps: true }
);

// Generate unique booking ID
bookingSchema.pre("validate", async function () {
  if (!this.bookingId) {
    this.bookingId =
      "SL-" +
      Date.now().toString(36).toUpperCase() +
      "-" +
      crypto.randomBytes(3).toString("hex").toUpperCase();
  }
});

module.exports = mongoose.model("Booking", bookingSchema);