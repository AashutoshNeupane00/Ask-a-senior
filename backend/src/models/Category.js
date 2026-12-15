import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 30 },
  description: { type: String, required: true, maxlength: 100 },
});

export default mongoose.model("Category", categorySchema);
