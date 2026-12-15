import mongoose from "mongoose";

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

export function validateRegister(req, res, next) {
  const { collegeId, fullName, email, password } = req.body || {};

  if (![collegeId, fullName, email, password].every(isFilled)) {
    return res.status(400).json({ message: "College ID, name, email and password are required" });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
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
