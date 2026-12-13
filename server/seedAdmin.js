import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Setting from "./models/Setting.js";

await mongoose.connect(process.env.MONGODB_URI);
const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const initialCode = process.env.INITIAL_ADMIN_CODE || "";
if (!email || password.length < 12 || initialCode.length < 8) {
  console.error("Set ADMIN_EMAIL, ADMIN_PASSWORD (12+ chars), INITIAL_ADMIN_CODE (8+ chars) in .env");
  process.exit(1);
}
let admin = await User.findOne({ email });
if (!admin) {
  admin = await User.create({ name: "Eduvia Admin", email, passwordHash: await bcrypt.hash(password, 12), role: "admin", isEmailVerified: true, isApproved: true });
  console.log("Admin created:", email);
} else console.log("Admin already exists:", email);
let setting = await Setting.findOne({ key: "adminRegistrationCode" });
if (!setting) {
  await Setting.create({ key: "adminRegistrationCode", valueHash: await bcrypt.hash(initialCode, 12) });
  console.log("Initial admin registration secret configured.");
} else console.log("Admin registration secret already exists; not overwritten.");
await mongoose.disconnect();
