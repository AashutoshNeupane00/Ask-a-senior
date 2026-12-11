// Prints every request in the terminal, e.g. "POST /api/auth/login 200"
export default function logger(req, res, next) {
  res.on("finish", () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode}`));
  next();
}
