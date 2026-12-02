require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");

const { connectDB } = require("./config/db");
require("./models/User");
require("./models/Filing");

const authRoutes = require("./routes/auth.routes");
const taxRoutes = require("./routes/tax.routes");
const filingRoutes = require("./routes/filing.routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Static access to uploaded documents (PAN/Aadhaar/salary slips)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Global rate limit - protects auth and calculation endpoints from abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "degraded",
    database: databaseConnected ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tax", taxRoutes);
app.use("/api/filings", filingRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB(); // connects to MongoDB (MONGO_URI in .env)
  } catch (err) {
    console.error(`Database unavailable: ${err.message}`);
    console.error("The API will start in degraded mode; database-backed features are disabled.");
  }

  app.listen(PORT, () => {
    console.log(`ITRPLUS backend running on http://localhost:${PORT}`);
  });
}

start();

module.exports = app;
