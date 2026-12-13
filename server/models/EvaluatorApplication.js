import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  qualification: { type: String, required: true },
  university: { type: String, required: true },
  specialization: { type: String, required: true },
  experience: { type: String, default: "" },
  subjects: [{ type: String }],
  certificateUrl: { type: String, default: "" },
  certificateName: { type: String, default: "" },
  idProofUrl: { type: String, default: "" },
  status: { type: String, enum: ["pending", "approved", "rejected", "more_info"], default: "pending" },
  adminNote: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("EvaluatorApplication", schema);
