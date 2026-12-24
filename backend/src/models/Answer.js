import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // When true, the senior's name is hidden from other users.
    isAnonymous: { type: Boolean, default: false },
    body: { type: String, required: true, trim: true, maxlength: 3000 },
    editedAt: Date, // set when the senior edits their answer
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model("Answer", answerSchema);
