import mongoose from "mongoose";
import Alias from "../models/Alias.js";
import Category from "../models/Category.js";
import Question from "../models/Question.js";
import { randomAlias } from "../utils/alias.js";

// What other users are allowed to see. There is no user id or real name here.
function publicQuestion(question) {
  return {
    id: question._id,
    title: question.title,
    body: question.body,
    category: question.category && { id: question.category._id, name: question.category.name },
    alias: question.alias?.aliasName,
    createdAt: question.createdAt,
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

  res.status(201).json({ question: publicQuestion({ ...question.toObject(), category, alias }) });
}

// Optional filters: ?category=<id>&search=<words>
export async function listQuestions(req, res) {
  const { category, search } = req.query;
  const filter = {};

  if (typeof category === "string" && category) {
    if (!mongoose.isValidObjectId(category)) return res.status(400).json({ message: "Invalid category" });
    filter.category = category;
  }
  if (typeof search === "string" && search.trim()) {
    const words = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: words }, { body: words }];
  }

  const questions = await Question.find(filter)
    .sort({ createdAt: -1 })
    .populate("category", "name")
    .populate("alias", "aliasName");

  res.json({ count: questions.length, questions: questions.map(publicQuestion) });
}
