import mongoose from "mongoose";
const schema = new mongoose.Schema({
  submission: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, unique: true },
  evaluator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  marks: { type: Number, min: 0, max: 10, required: true },
  feedback: { type: String, required: true }
}, { timestamps: true });
export default mongoose.model("Evaluation", schema);
