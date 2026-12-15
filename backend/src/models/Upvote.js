import mongoose from "mongoose";

const upvoteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// One vote per user per question.
upvoteSchema.index({ user: 1, question: 1 }, { unique: true });

export default mongoose.model("Upvote", upvoteSchema);
