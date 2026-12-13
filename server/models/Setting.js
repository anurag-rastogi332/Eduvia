import mongoose from "mongoose";
const schema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  valueHash: { type: String, required: true }
}, { timestamps: true });
export default mongoose.model("Setting", schema);
