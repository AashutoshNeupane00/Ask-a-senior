import { Router } from "express";
import {
  listUsers,
  dashboard,
  decideVerification,
  togglePin,
  removeQuestion,
  removeAnswer,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validateId } from "../middleware/validateMiddleware.js";

const router = Router();

// Every route here needs a valid login AND the admin role.
router.use(protect, authorize("admin"));

router.get("/users", listUsers);
router.get("/dashboard", dashboard);
router.patch("/verifications/:id", validateId, decideVerification);
router.patch("/questions/:id/pin", validateId, togglePin);
router.delete("/questions/:id", validateId, removeQuestion);
router.delete("/answers/:id", validateId, removeAnswer);

export default router;
