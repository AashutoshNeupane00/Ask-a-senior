import mongoose from "mongoose";

const verificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    academicYear: { type: Number, required: true, enum: [3, 4] },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    decidedAt: Date,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model("SeniorVerification", verificationSchema);
