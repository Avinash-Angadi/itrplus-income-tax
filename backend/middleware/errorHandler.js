function notFound(req, res, next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);

  // Invalid MongoDB ObjectId in a route param (e.g. GET /api/filings/xyz)
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(404).json({ error: "Resource not found" });
  }

  // Mongoose duplicate-key error (e.g. registering an email that already exists)
  if (err.code === 11000) {
    return res.status(409).json({ error: "A record with that value already exists" });
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal server error",
  });
}

module.exports = { notFound, errorHandler };
