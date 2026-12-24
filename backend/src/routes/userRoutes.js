import { Router } from "express";
import { updateProfile, changePassword, removeProfilePicture } from "../controllers/userController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";
import { validateProfile, validatePasswordChange } from "../middleware/validateMiddleware.js";

const router = Router();
router.use(protect);

router.put("/me", uploadImage("profilePicture"), validateProfile, updateProfile);
router.put("/me/password", validatePasswordChange, changePassword);
router.delete("/me/picture", authorize("admin"), removeProfilePicture);

export default router;
