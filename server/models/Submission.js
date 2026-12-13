import mongoose from "mongoose";
const fileSchema = new mongoose.Schema({
  url: { type: String, required: true },
  name: { type: String, default: "" },
  type: { type: String, default: "" }
}, { _id: false });

const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  question: { type: String, default: "" },
  description: { type: String, default: "" },
  fileUrl: { type: String, required: true },
  fileName: { type: String, default: "" },
  fileType: { type: String, default: "" },
  files: { type: [fileSchema], default: [] },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  status: { type: String, enum: ["submitted", "assigned", "under_review", "evaluated"], default: "submitted" }
}, { timestamps: true });
export default mongoose.model("Submission", schema);
