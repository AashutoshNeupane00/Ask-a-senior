import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    // Who asked is stored, but it is never sent to other users. Only the alias is.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    alias: { type: mongoose.Schema.Types.ObjectId, ref: "Alias", required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 3000 },
    upvotesCount: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
    editedAt: Date, // set when the asker edits the question
    // "removed" questions are hidden but kept, so the moderation log still makes sense.
    status: { type: String, enum: ["active", "removed"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);
