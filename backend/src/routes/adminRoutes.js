import { Router } from "express";
import { listUsers } from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

// Every route here needs a valid login AND the admin role.
router.use(protect, authorize("admin"));

router.get("/users", listUsers);

export default router;
