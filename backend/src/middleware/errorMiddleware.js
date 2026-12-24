// Runs when no route matched the request.
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

// Runs when any route throws an error. Express knows this from the 4 parameters.
export function errorHandler(error, req, res, next) {
  if (error.code === 11000) {
    return res.status(409).json({ message: "Email or college ID is already registered" });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "Server error" });
}
