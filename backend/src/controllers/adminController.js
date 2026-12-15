import Answer from "../models/Answer.js";
import ModerationLog from "../models/ModerationLog.js";
import Question from "../models/Question.js";
import SeniorVerification from "../models/SeniorVerification.js";
import User from "../models/User.js";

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
