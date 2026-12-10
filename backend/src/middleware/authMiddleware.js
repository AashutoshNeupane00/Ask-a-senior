import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Allows the request only if it carries a valid token.
export async function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(id);
  } catch {
    req.user = null;
  }

  if (!req.user) return res.status(401).json({ message: "Not authenticated" });
  next();
}

// Use after protect, e.g. authorize("admin")
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission" });
    }
    next();
  };
}
