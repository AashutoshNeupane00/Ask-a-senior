import { Router } from "express";
import { register, login, getMe, requestVerification } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRegister, validateLogin, validateVerification } from "../middleware/validateMiddleware.js";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.get("/me", protect, getMe);
router.post("/verification", protect, validateVerification, requestVerification);

export default router;
