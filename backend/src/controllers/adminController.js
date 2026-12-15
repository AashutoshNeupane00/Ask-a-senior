import User from "../models/User.js";

// Admin only: list every registered user, newest first.
export async function listUsers(req, res) {
  const users = await User.find().sort({ _id: -1 });
  res.json({ count: users.length, users });
}
