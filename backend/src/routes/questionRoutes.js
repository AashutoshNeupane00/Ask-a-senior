import { Router } from "express";
import { listCategories, createQuestion, listQuestions } from "../controllers/questionController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validateQuestion } from "../middleware/validateMiddleware.js";

const router = Router();
router.use(protect);

router.get("/categories", listCategories);
router.get("/questions", listQuestions);
// Only juniors ask questions.
router.post("/questions", authorize("junior"), validateQuestion, createQuestion);

export default router;
