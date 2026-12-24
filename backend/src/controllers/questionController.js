import mongoose from "mongoose";
import Alias from "../models/Alias.js";
import Answer from "../models/Answer.js";
import Category from "../models/Category.js";
import Question from "../models/Question.js";
import Upvote from "../models/Upvote.js";
import { randomAlias } from "../utils/alias.js";

// A senior's name is only shown when the answer is not anonymous.
function publicAnswer(answer, userId) {
  const hidden = answer.isAnonymous;
  return {
    id: answer._id,
    body: answer.body,
    createdAt: answer.createdAt,
    edited: Boolean(answer.editedAt),
    isMine: String(answer.user?._id ?? answer.user) === String(userId),
    seniorName: hidden ? null : answer.user?.fullName,
    seniorYear: hidden ? null : answer.user?.academicYear,
  };
}

// What other users are allowed to see. There is no user id or real name of the asker here.
function publicQuestion(question, { answers = [], upvoted = false, userId } = {}) {
  return {
    id: question._id,
    title: question.title,
    body: question.body,
    category: question.category && { id: question.category._id, name: question.category.name },
    alias: question.alias?.aliasName,
    upvotes: question.upvotesCount,
    isPinned: question.isPinned,
    upvoted,
    // Only tells the viewer whether it is their own question. It never says who else asked.
    isMine: String(question.user) === String(userId),
    edited: Boolean(question.editedAt),
    createdAt: question.createdAt,
    answers: answers.map((a) => publicAnswer(a, userId)),
  };
}

export async function listCategories(req, res) {
  const categories = await Category.find().sort({ _id: 1 });
  res.json({ categories });
}

export async function createQuestion(req, res) {
  const { title, body, categoryId } = req.body;

  if (!mongoose.isValidObjectId(categoryId)) {
    return res.status(400).json({ message: "Choose a valid category" });
  }
  const category = await Category.findById(categoryId);
  if (!category) return res.status(400).json({ message: "Choose a valid category" });

  // Each junior keeps one hidden name. It is created the first time they ask.
  const alias =
    (await Alias.findOne({ user: req.user._id, isActive: true })) ||
    (await Alias.create({ user: req.user._id, aliasName: randomAlias() }));

  const question = await Question.create({ user: req.user._id, alias: alias._id, category: category._id, title, body });

  res.status(201).json({ question: publicQuestion({ ...question.toObject(), category, alias }, { userId: req.user._id }) });
}

// Optional: ?category=<id>&search=<words>&sort=top|newest   (pinned questions always come first)
export async function listQuestions(req, res) {
  const { category, search, sort } = req.query;
  const filter = { status: "active" };

  if (typeof category === "string" && category) {
    if (!mongoose.isValidObjectId(category)) return res.status(400).json({ message: "Invalid category" });
    filter.category = category;
  }
  if (typeof search === "string" && search.trim()) {
    const words = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: words }, { body: words }];
  }

  const order = sort === "newest" ? { isPinned: -1, createdAt: -1 } : { isPinned: -1, upvotesCount: -1, createdAt: -1 };

  const questions = await Question.find(filter)
    .sort(order)
    .populate("category", "name")
    .populate("alias", "aliasName");

  const ids = questions.map((q) => q._id);
  const answers = await Answer.find({ question: { $in: ids } })
    .sort({ createdAt: 1 })
    .populate("user", "fullName academicYear");
  const votes = await Upvote.find({ user: req.user._id, question: { $in: ids } });
  const voted = new Set(votes.map((v) => String(v.question)));

  res.json({
    count: questions.length,
    questions: questions.map((q) =>
      publicQuestion(q, {
        answers: answers.filter((a) => String(a.question) === String(q._id)),
        upvoted: voted.has(String(q._id)),
        userId: req.user._id,
      })
    ),
  });
}

// Clicking once adds your vote, clicking again takes it back.
export async function toggleUpvote(req, res) {
  const { id } = req.params;
  if (!(await Question.exists({ _id: id, status: "active" }))) {
    return res.status(404).json({ message: "Question not found" });
  }

  const removed = await Upvote.findOneAndDelete({ user: req.user._id, question: id });
  let change = -1;

  if (!removed) {
    try {
      await Upvote.create({ user: req.user._id, question: id });
      change = 1;
    } catch (error) {
      if (error.code !== 11000) throw error;
      change = 0; // a double click already added the vote
    }
  }

  const question = await Question.findByIdAndUpdate(id, { $inc: { upvotesCount: change } }, { new: true });
  res.json({ upvotes: question.upvotesCount, upvoted: change !== -1 });
}

export async function addAnswer(req, res) {
  const { id } = req.params;
  if (!(await Question.exists({ _id: id, status: "active" }))) {
    return res.status(404).json({ message: "Question not found" });
  }

  const answer = await Answer.create({
    question: id,
    user: req.user._id,
    body: req.body.body,
    isAnonymous: req.body.isAnonymous === true,
  });

  res.status(201).json({ answer: publicAnswer({ ...answer.toObject(), user: req.user }, req.user._id) });
}

// UPDATE: only the junior who asked can edit their own question.
export async function updateQuestion(req, res) {
  const { title, body, categoryId } = req.body;

  if (!mongoose.isValidObjectId(categoryId) || !(await Category.exists({ _id: categoryId }))) {
    return res.status(400).json({ message: "Choose a valid category" });
  }
  const question = await Question.findOne({ _id: req.params.id, status: "active" });
  if (!question) return res.status(404).json({ message: "Question not found" });
  if (String(question.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "You can only edit your own questions" });
  }

  question.title = title;
  question.body = body;
  question.category = categoryId;
  question.editedAt = new Date();
  await question.save();
  res.json({ message: "Question updated" });
}

// DELETE: only the junior who asked can delete their own question. (Admins use the admin route.)
export async function deleteOwnQuestion(req, res) {
  const question = await Question.findOne({ _id: req.params.id, status: "active" });
  if (!question) return res.status(404).json({ message: "Question not found" });
  if (String(question.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "You can only delete your own questions" });
  }

  question.status = "removed";
  await question.save();
  res.json({ message: "Question deleted" });
}

// UPDATE: a senior can edit only their own answer.
export async function updateAnswer(req, res) {
  const answer = await Answer.findById(req.params.id);
  if (!answer) return res.status(404).json({ message: "Answer not found" });
  if (String(answer.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "You can only edit your own answers" });
  }

  answer.body = req.body.body;
  if (typeof req.body.isAnonymous === "boolean") answer.isAnonymous = req.body.isAnonymous;
  answer.editedAt = new Date();
  await answer.save();
  res.json({ message: "Answer updated" });
}

// DELETE: a senior can delete only their own answer. (Admins use the admin route.)
export async function deleteOwnAnswer(req, res) {
  const answer = await Answer.findById(req.params.id);
  if (!answer) return res.status(404).json({ message: "Answer not found" });
  if (String(answer.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "You can only delete your own answers" });
  }

  await answer.deleteOne();
  res.json({ message: "Answer deleted" });
}
