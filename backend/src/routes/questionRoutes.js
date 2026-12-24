import { Router } from "express";
import {
  listCategories,
  createQuestion,
  listQuestions,
  toggleUpvote,
  addAnswer,
  updateQuestion,
  deleteOwnQuestion,
  updateAnswer,
  deleteOwnAnswer,
} from "../controllers/questionController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validateQuestion, validateAnswer, validateId } from "../middleware/validateMiddleware.js";

const router = Router();
router.use(protect);

router.get("/categories", listCategories);
router.get("/questions", listQuestions);
// Only juniors ask questions.
router.post("/questions", authorize("junior"), validateQuestion, createQuestion);
// Juniors can change or delete only their own questions.
router.put("/questions/:id", authorize("junior"), validateId, validateQuestion, updateQuestion);
router.delete("/questions/:id", authorize("junior"), validateId, deleteOwnQuestion);
// Everyone logged in can upvote.
router.post("/questions/:id/upvote", validateId, toggleUpvote);
// Only verified seniors answer.
router.post("/questions/:id/answers", authorize("senior"), validateId, validateAnswer, addAnswer);
// Seniors can change or delete only their own answers.
router.put("/answers/:id", authorize("senior"), validateId, validateAnswer, updateAnswer);
router.delete("/answers/:id", authorize("senior"), validateId, deleteOwnAnswer);

export default router;
