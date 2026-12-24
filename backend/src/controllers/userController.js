import User from "../models/User.js";
import { deleteUpload } from "../utils/files.js";

// UPDATE: change your own name and/or profile picture.
export async function updateProfile(req, res) {
  const user = req.user;
  const oldPicture = user.profilePicture;

  if (req.body.fullName !== undefined) user.fullName = req.body.fullName;
  if (req.file) user.profilePicture = `/uploads/${req.file.filename}`;
  await user.save();

  if (req.file) deleteUpload(oldPicture); // the old picture is no longer needed
  res.json({ user });
}

// UPDATE: change your own password.
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.checkPassword(currentPassword))) {
    return res.status(400).json({ message: "Current password is wrong" });
  }

  user.password = newPassword; // hashed by the User model
  await user.save();
  res.json({ message: "Password changed" });
}

// DELETE: only admins may remove their picture, because it is optional for them.
export async function removeProfilePicture(req, res) {
  const oldPicture = req.user.profilePicture;
  req.user.profilePicture = null;
  await req.user.save();

  deleteUpload(oldPicture);
  res.json({ user: req.user });
}
