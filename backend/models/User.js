const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["customer", "provider", "admin"],
      default: "customer",
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },

    // Saved Addresses
    savedAddresses: [
      {
        label: {
          type: String,
          default: "Home",
          trim: true,
        },
        address: {
          type: String,
          required: true,
          trim: true,
          maxlength: 300,
        },
        city: {
          type: String,
          default: "",
          trim: true,
        },
        pincode: {
          type: String,
          default: "",
          trim: true,
        },
      },
    ],

    // Location Preferences
    preferredLocation: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },

    // Notification Preferences
    notifications: {
      booking: {
        type: Boolean,
        default: true,
      },
      email: {
        type: Boolean,
        default: true,
      },
    },

    // Privacy Preferences
    privacy: {
      profileVisible: {
        type: Boolean,
        default: true,
      },
    },

    // Professional Details
    profession: {
      type: String,
      enum: [
        "",
        "Electrician",
        "Plumber",
        "Carpenter",
        "Tailor",
        "Maintenance",
      ],
      default: "",
    },

    experience: {
      type: Number,
      default: 0,
      min: 0,
      max: 60,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    startingPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    location: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },

    image: {
      type: String,
      default: "",
    },

    // Provider Verification
    verification: {
      status: {
        type: String,
        enum: ["Not Submitted", "Pending", "Approved", "Rejected"],
        default: "Not Submitted",
      },

      identityDocument: {
        type: String,
        default: "",
      },

      skillDocument: {
        type: String,
        default: "",
      },

      adminRemarks: {
        type: String,
        default: "",
        trim: true,
        maxlength: 1000,
      },

      submittedAt: {
        type: Date,
        default: null,
      },

      reviewedAt: {
        type: Date,
        default: null,
      },
    },

    verified: {
      type: Boolean,
      default: false,
    },

    availability: {
      type: String,
      enum: ["Available", "Busy", "Unavailable"],
      default: "Available",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);