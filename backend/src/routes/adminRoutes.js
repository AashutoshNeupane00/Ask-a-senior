import { Router } from "express";
import {
  listUsers,
  dashboard,
  decideVerification,
  togglePin,
  removeQuestion,
  removeAnswer,
  createCategory,
  updateCategory,
  deleteCategory,
  changeUserRole,
  deleteUser,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";
import { validateId, validateCategory, validateRoleChange } from "../middleware/validateMiddleware.js";

const router = Router();

// Every route here needs a valid login AND the admin role.
router.use(protect, authorize("admin"));

router.get("/users", listUsers);
router.patch("/users/:id/role", validateId, validateRoleChange, changeUserRole);
router.delete("/users/:id", validateId, deleteUser);
router.get("/dashboard", dashboard);
router.post("/categories", uploadImage("image"), validateCategory, createCategory);
router.put("/categories/:id", validateId, uploadImage("image"), validateCategory, updateCategory);
router.delete("/categories/:id", validateId, deleteCategory);
router.patch("/verifications/:id", validateId, decideVerification);
router.patch("/questions/:id/pin", validateId, togglePin);
router.delete("/questions/:id", validateId, removeQuestion);
router.delete("/answers/:id", validateId, removeAnswer);

export default router;
