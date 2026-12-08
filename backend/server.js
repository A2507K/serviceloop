require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Middleware
const { handleUploadError } = require("./Middleware/upload");

// Routes
const authRoutes = require("./routes/auth");
const serviceRoutes = require("./routes/services");
const professionalRoutes = require("./routes/professionals");
const bookingRoutes = require("./routes/bookings");
const adminRoutes = require("./routes/admin");

const app = express();

// =====================================
// CORS SECURITY
// =====================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://serviceloop-huek.vercel.app",
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((url) =>
        url.trim().replace(/\/$/, "")
      )
    : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS origin:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json({ limit: "10kb" }));

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/professionals", professionalRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);

// =====================================
// HEALTH CHECK
// =====================================

app.get("/", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: "ServiceLoop Backend is running!",
    database: databaseConnected ? "Connected" : "Disconnected",
  });
});

app.get("/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    server: "Running",
    database: databaseConnected ? "Connected" : "Disconnected",
  });
});

// =====================================
// UPLOAD ERROR HANDLER
// =====================================

app.use(handleUploadError);

// =====================================
// GENERAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Access denied by CORS policy.",
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

// =====================================
// START SERVER AFTER DATABASE CONNECTS
// =====================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from environment variables.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`ServiceLoop server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server Startup Failed:", error.message);
    process.exit(1);
  }
};

startServer();
