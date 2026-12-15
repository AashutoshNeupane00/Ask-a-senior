import mongoose from "mongoose";

// A record of what each admin did, e.g. "pin", "remove_question".
const logSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    action: { type: String, required: true, maxlength: 30 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model("ModerationLog", logSchema);
