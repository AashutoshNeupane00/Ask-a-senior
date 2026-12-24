import Alias from "../models/Alias.js";
import Answer from "../models/Answer.js";
import Category from "../models/Category.js";
import ModerationLog from "../models/ModerationLog.js";
import Question from "../models/Question.js";
import SeniorVerification from "../models/SeniorVerification.js";
import Upvote from "../models/Upvote.js";
import User from "../models/User.js";
import { deleteUpload } from "../utils/files.js";

const log = (admin, question, action) => ModerationLog.create({ admin: admin._id, question, action });

// List every registered user, newest first.
export async function listUsers(req, res) {
  const users = await User.find().sort({ _id: -1 });
  res.json({ count: users.length, users });
}

// The numbers and the waiting senior requests shown on the admin page.
export async function dashboard(req, res) {
  const active = await Question.find({ status: "active" }, "upvotesCount isPinned");

  const stats = {
    questions: active.length,
    answers: await Answer.countDocuments(),
    upvotes: active.reduce((total, q) => total + q.upvotesCount, 0),
    pinned: active.filter((q) => q.isPinned).length,
  };

  const requests = await SeniorVerification.find({ status: "pending" })
    .sort({ _id: 1 })
    .populate("user", "fullName collegeId email");

  res.json({
    stats,
    requests: requests.map((r) => ({
      id: r._id,
      academicYear: r.academicYear,
      fullName: r.user?.fullName,
      collegeId: r.user?.collegeId,
      email: r.user?.email,
      createdAt: r.createdAt,
    })),
  });
}

export async function decideVerification(req, res) {
  const { status } = req.body || {};
  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Status must be approved or rejected" });
  }

  const request = await SeniorVerification.findOneAndUpdate(
    { _id: req.params.id, status: "pending" },
    { status, decidedBy: req.user._id, decidedAt: new Date() },
    { new: true }
  );
  if (!request) return res.status(404).json({ message: "Request not found" });

  if (status === "approved") {
    await User.updateOne({ _id: request.user, role: "junior" }, { role: "senior", academicYear: request.academicYear });
  }
  res.json({ message: `Request ${status}` });
}

export async function togglePin(req, res) {
  const question = await Question.findOne({ _id: req.params.id, status: "active" });
  if (!question) return res.status(404).json({ message: "Question not found" });

  question.isPinned = !question.isPinned;
  await question.save();
  await log(req.user, question._id, question.isPinned ? "pin" : "unpin");
  res.json({ isPinned: question.isPinned });
}

export async function removeQuestion(req, res) {
  const question = await Question.findOneAndUpdate({ _id: req.params.id, status: "active" }, { status: "removed" });
  if (!question) return res.status(404).json({ message: "Question not found" });

  await log(req.user, question._id, "remove_question");
  res.json({ message: "Question removed" });
}

export async function removeAnswer(req, res) {
  const answer = await Answer.findByIdAndDelete(req.params.id);
  if (!answer) return res.status(404).json({ message: "Answer not found" });

  await log(req.user, answer.question, "remove_answer");
  res.json({ message: "Answer removed" });
}

// ---- Categories: create, update and delete topics ----

export async function createCategory(req, res) {
  const { name, description } = req.body;
  const category = await Category.create({
    name: name.trim(),
    description: description.trim(),
    image: req.file ? `/uploads/${req.file.filename}` : null,
  });
  res.status(201).json({ category });
}

export async function updateCategory(req, res) {
  const { name, description } = req.body;
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found" });

  const oldImage = category.image;

  category.name = name.trim();
  category.description = description.trim();
  if (req.file) category.image = `/uploads/${req.file.filename}`;

  await category.save();

  if (req.file && oldImage) deleteUpload(oldImage);

  res.json({ category });
}

// A category that still has questions cannot be deleted.
export async function deleteCategory(req, res) {
  if (await Question.exists({ category: req.params.id })) {
    return res.status(409).json({ message: "This category still has questions, so it cannot be deleted" });
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found" });

  if (category.image) deleteUpload(category.image);

  res.json({ message: "Category deleted" });
}

// ---- Users: change a role, delete an account ----

export async function changeUserRole(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user.role === "admin") return res.status(403).json({ message: "Admin accounts cannot be changed" });
  if (req.body.role === "senior" && user.academicYear < 3) {
    return res.status(400).json({ message: "Only 3rd and 4th year students can be seniors" });
  }

  user.role = req.body.role;
  await user.save();
  res.json({ user });
}

export async function deleteUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user.role === "admin") return res.status(403).json({ message: "Admin accounts cannot be deleted" });

  // Take back the votes this user gave, then clear everything they own.
  const votes = await Upvote.find({ user: user._id }, "question");
  if (votes.length) {
    await Question.updateMany({ _id: { $in: votes.map((v) => v.question) } }, { $inc: { upvotesCount: -1 } });
  }
  await Upvote.deleteMany({ user: user._id });
  await Answer.deleteMany({ user: user._id });
  await SeniorVerification.deleteMany({ user: user._id });
  // Their questions stay hidden (not erased) so the moderation log still makes sense.
  await Question.updateMany({ user: user._id }, { status: "removed" });
  await Alias.deleteMany({ user: user._id });

  deleteUpload(user.profilePicture);
  await user.deleteOne();
  res.json({ message: "User deleted" });
}
