import mongoose from "mongoose";

// The hidden name a junior uses instead of their real name.
const aliasSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    aliasName: { type: String, required: true, maxlength: 30 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model("Alias", aliasSchema);
