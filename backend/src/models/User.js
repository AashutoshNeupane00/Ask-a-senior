import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  collegeId: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  fullName: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 100 },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["junior", "senior", "admin"], default: "junior" },
  academicYear: { type: Number, required: true, enum: [1, 2, 3, 4] },
  // Path of the uploaded picture, e.g. /uploads/abc.png. Required for users, optional for admins.
  profilePicture: { type: String, default: null },
}, { timestamps: true }); // adds createdAt and updatedAt

// Hash the password before saving it.
userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.checkPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

// Never send the password back to the client.
userSchema.set("toJSON", {
  transform: (doc, user) => {
    delete user.password;
    // Accounts made before timestamps were added: read the date from the id.
    user.createdAt ??= doc._id.getTimestamp();
    return user;
  },
});

export default mongoose.model("User", userSchema);
