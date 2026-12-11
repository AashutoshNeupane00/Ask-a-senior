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
