import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Input is checked by validateMiddleware, and errors go to errorMiddleware.

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export async function register(req, res) {
  const { collegeId, fullName, email, password, academicYear } = req.body;

  // Role is not taken from the request, so everyone starts as a junior.
  const user = await User.create({ collegeId, fullName, email, password, academicYear });
  res.status(201).json({ token: signToken(user), user });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.json({ token: signToken(user), user });
}

export function getMe(req, res) {
  res.json({ user: req.user });
}
