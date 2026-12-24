import mongoose from "mongoose";

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

export function validateRegister(req, res, next) {
  const { collegeId, fullName, email, password, academicYear } = req.body || {};

  if (![collegeId, fullName, email, password].every(isFilled)) {
    return res.status(400).json({ message: "College ID, name, email and password are required" });
  }
  if (fullName.trim().length < 2 || fullName.trim().length > 50) {
    return res.status(400).json({ message: "Name must be 2 to 50 characters" });
  }
  if (collegeId.trim().length < 3 || collegeId.trim().length > 20) {
    return res.status(400).json({ message: "College ID must be 3 to 20 characters" });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim()) || email.trim().length > 100) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }
  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ message: "Password must be 8 to 72 characters" });
  }
  if (![1, 2, 3, 4].includes(Number(academicYear))) {
    return res.status(400).json({ message: "Academic year must be 1, 2, 3 or 4" });
  }
  next();
}

// Users must upload a profile picture when they register.
export function requireProfilePicture(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ message: "Profile picture is required" });
  }
  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body || {};

  if (!isFilled(email) || !isFilled(password)) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  next();
}

export function validateQuestion(req, res, next) {
  const { title, body, categoryId } = req.body || {};

  if (!isFilled(categoryId)) {
    return res.status(400).json({ message: "Choose a category" });
  }
  if (!isFilled(title) || title.trim().length < 5 || title.trim().length > 120) {
    return res.status(400).json({ message: "Title must be 5 to 120 characters" });
  }
  if (!isFilled(body) || body.trim().length < 10 || body.trim().length > 3000) {
    return res.status(400).json({ message: "Details must be 10 to 3000 characters" });
  }
  next();
}

export function validateAnswer(req, res, next) {
  const { body } = req.body || {};

  if (!isFilled(body) || body.trim().length < 10 || body.trim().length > 3000) {
    return res.status(400).json({ message: "Answer must be 10 to 3000 characters" });
  }
  next();
}

// Only 3rd and 4th year students can ask to become a senior.
export function validateVerification(req, res, next) {
  if (![3, 4].includes(Number(req.body?.year))) {
    return res.status(400).json({ message: "Only 3rd and 4th year students can be verified" });
  }
  next();
}

// Checks that :id in the URL looks like a real database id.
export function validateId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid id" });
  }
  next();
}

// Profile update: a new name, a new picture, or both.
export function validateProfile(req, res, next) {
  const { fullName } = req.body || {};

  if (fullName === undefined && !req.file) {
    return res.status(400).json({ message: "Send a new name or a new picture" });
  }
  if (fullName !== undefined && (!isFilled(fullName) || fullName.trim().length < 2 || fullName.trim().length > 50)) {
    return res.status(400).json({ message: "Name must be 2 to 50 characters" });
  }
  next();
}

export function validatePasswordChange(req, res, next) {
  const { currentPassword, newPassword } = req.body || {};

  if (!isFilled(currentPassword) || typeof newPassword !== "string") {
    return res.status(400).json({ message: "Current password and new password are required" });
  }
  if (newPassword.length < 8 || newPassword.length > 72) {
    return res.status(400).json({ message: "New password must be 8 to 72 characters" });
  }
  next();
}

// Categories (admin): a short name and a short description.
export function validateCategory(req, res, next) {
  const { name, description } = req.body || {};

  if (!isFilled(name) || name.trim().length < 2 || name.trim().length > 30) {
    return res.status(400).json({ message: "Category name must be 2 to 30 characters" });
  }
  if (!isFilled(description) || description.trim().length < 3 || description.trim().length > 100) {
    return res.status(400).json({ message: "Description must be 3 to 100 characters" });
  }
  next();
}

// Admins can only switch an account between junior and senior.
export function validateRoleChange(req, res, next) {
  if (!["junior", "senior"].includes(req.body?.role)) {
    return res.status(400).json({ message: "Role must be junior or senior" });
  }
  next();
}
