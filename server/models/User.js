import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["student", "evaluator", "admin"], default: "student" },
  isEmailVerified: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false },
  bio: { type: String, default: "" },
  photo: { type: String, default: "" },
  college: { type: String, default: "" },
  course: { type: String, default: "" },
  year: { type: String, default: "" },
  semester: { type: String, default: "" },
  preparation: { type: String, default: "" },
  targetYear: { type: String, default: "" },
  interests: [{ type: String }],
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

export default mongoose.model("User", userSchema);
