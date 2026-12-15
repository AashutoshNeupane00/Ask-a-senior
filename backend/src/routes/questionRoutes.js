import { Router } from "express";
import {
  listCategories,
  createQuestion,
  listQuestions,
  toggleUpvote,
  addAnswer,
} from "../controllers/questionController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validateQuestion, validateAnswer, validateId } from "../middleware/validateMiddleware.js";

const router = Router();
router.use(protect);

router.get("/categories", listCategories);
router.get("/questions", listQuestions);
// Only juniors ask questions.
router.post("/questions", authorize("junior"), validateQuestion, createQuestion);
// Everyone logged in can upvote.
router.post("/questions/:id/upvote", validateId, toggleUpvote);
// Only verified seniors answer.
router.post("/questions/:id/answers", authorize("senior"), validateId, validateAnswer, addAnswer);

export default router;
