import jwt from "jsonwebtoken";
import User from "../models/User.js";
import SeniorVerification from "../models/SeniorVerification.js";

// Input is checked by validateMiddleware, and errors go to errorMiddleware.

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export async function register(req, res) {
  const { collegeId, fullName, email, password, academicYear } = req.body;

  // Role is not taken from the request, so everyone starts as a junior.
  const profilePicture = `/uploads/${req.file.filename}`; // checked by requireProfilePicture
  const user = await User.create({ collegeId, fullName, email, password, academicYear, profilePicture });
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

// The profile, plus the state of the user's latest senior verification request.
export async function getMe(req, res) {
  const latest = await SeniorVerification.findOne({ user: req.user._id }).sort({ _id: -1 });
  res.json({ user: { ...req.user.toJSON(), verification: latest?.status ?? null } });
}

export async function requestVerification(req, res) {
  if (req.user.role !== "junior") {
    return res.status(400).json({ message: "Your account does not need verification" });
  }
  if (await SeniorVerification.exists({ user: req.user._id, status: "pending" })) {
    return res.status(409).json({ message: "Your request is already waiting for the admin" });
  }
  await SeniorVerification.create({ user: req.user._id, academicYear: Number(req.body.year) });
  res.status(201).json({ message: "Request sent to the admin" });
}
