import mongoose from "mongoose";
const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  submission: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, unique: true },
  evaluation: { type: mongoose.Schema.Types.ObjectId, ref: "Evaluation", required: true },
  subject: String,
  topic: String,
  fileUrl: String,
  fileType: String,
  files: [{ url: String, name: String, type: String }],
  marks: Number,
  feedback: String,
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  comments: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, text: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });
export default mongoose.model("Post", schema);
