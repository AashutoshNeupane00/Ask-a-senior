import { Router } from "express";
import { register, login, getMe, requestVerification } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";
import { validateRegister, requireProfilePicture, validateLogin, validateVerification } from "../middleware/validateMiddleware.js";

const router = Router();

// Registration is sent as form-data because it includes the profile picture file.
router.post("/register", uploadImage("profilePicture"), validateRegister, requireProfilePicture, register);
router.post("/login", validateLogin, login);
router.get("/me", protect, getMe);
router.post("/verification", protect, validateVerification, requestVerification);

export default router;
