import jwt from "jsonwebtoken";
import User from "../models/User.js";

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export async function register(req, res) {
  const { collegeId, fullName, email, password, academicYear } = req.body || {};

  const texts = [collegeId, fullName, email, password];
  if (!texts.every((value) => typeof value === "string" && value.trim())) {
    return res.status(400).json({ message: "College ID, name, email and password are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  try {
    // Role is not taken from the request, so everyone starts as a junior.
    const user = await User.create({ collegeId, fullName, email, password, academicYear });
    res.status(201).json({ token: signToken(user), user });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email or college ID is already registered" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await user.checkPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.json({ token: signToken(user), user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}

export function getMe(req, res) {
  res.json({ user: req.user });
}
