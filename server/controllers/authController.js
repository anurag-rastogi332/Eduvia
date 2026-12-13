import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Otp from "../models/Otp.js";
import Setting from "../models/Setting.js";
import EvaluatorApplication from "../models/EvaluatorApplication.js";
import { sendOtpEmail } from "../services/emailService.js";
import { uploadFile } from "../services/fileService.js";

function makeToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}
function safeUser(user) {
  const obj = user.toObject();
  delete obj.passwordHash;
  return obj;
}
function makeOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role, preparation, targetYear, college, course, year, semester, qualification, university, specialization, experience, subjects, adminCode } = req.body;
    if ((!name?.trim() && role !== "admin") || !email?.trim() || !password || !["student", "evaluator", "admin"].includes(role)) {
      return res.status(400).json({ message: "Email, password and a valid role are required. Name is required for students and evaluators." });
    }
    if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "An account already exists with this email." });

    if (role === "evaluator" && (!qualification || !university || !specialization)) {
      return res.status(400).json({ message: "Qualification, university and specialization are required." });
    }
    if (role === "admin") {
      const setting = await Setting.findOne({ key: "adminRegistrationCode" });
      const initialCode = process.env.INITIAL_ADMIN_CODE || "admin@123";
      const codeIsValid = setting
        ? await bcrypt.compare(adminCode || "", setting.valueHash)
        : (adminCode || "") === initialCode;
      if (!codeIsValid) {
        return res.status(403).json({ message: "Incorrect admin registration code." });
      }
      if (!setting) {
        await Setting.create({
          key: "adminRegistrationCode",
          valueHash: await bcrypt.hash(initialCode, 12)
        });
      }
    }

    const otp = makeOtp();
    const passwordHash = await bcrypt.hash(password, 12);
    const pendingData = {
      name: name?.trim() || "Admin", email: normalizedEmail, passwordHash, role,
      preparation, targetYear, college, course, year, semester,
      qualification, university, specialization, experience,
      subjects: Array.isArray(subjects) ? subjects : (typeof subjects === "string" ? subjects.split(",").map(s => s.trim()).filter(Boolean) : [])
    };
    await Otp.findOneAndUpdate(
      { email: normalizedEmail },
      { codeHash: await bcrypt.hash(otp, 10), data: pendingData, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
      { upsert: true, new: true }
    );
    await sendOtpEmail(normalizedEmail, otp);
    res.status(200).json({ message: "Verification code sent. Check your email.", email: normalizedEmail });
  } catch (error) { next(error); }
}

export async function verifyOtp(req, res, next) {
  try {
    const { email, code } = req.body;
    const record = await Otp.findOne({ email: email?.toLowerCase().trim() });
    if (!record || record.expiresAt < new Date()) return res.status(400).json({ message: "Code expired. Register again." });
    if (!(await bcrypt.compare(String(code || ""), record.codeHash))) return res.status(400).json({ message: "Incorrect verification code." });

    const data = record.data;
    const user = await User.create({
      name: data.name, email: data.email, passwordHash: data.passwordHash, role: data.role,
      isEmailVerified: true, isApproved: data.role === "student" || data.role === "admin",
      preparation: data.preparation || "", targetYear: data.targetYear || "",
      college: data.college || "", course: data.course || "", year: data.year || "", semester: data.semester || ""
    });
    if (data.role === "evaluator") {
      await EvaluatorApplication.create({
        user: user._id, qualification: data.qualification, university: data.university,
        specialization: data.specialization, experience: data.experience || "", subjects: data.subjects || []
      });
    }
    await Otp.deleteOne({ _id: record._id });
    res.status(201).json({ message: data.role === "evaluator" ? "Account created. Your evaluator application is pending admin approval." : "Account verified successfully.", token: makeToken(user), user: safeUser(user) });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) return res.status(401).json({ message: "Invalid email or password." });
    if (!user.isEmailVerified) return res.status(403).json({ message: "Please verify your email first." });
    res.json({ message: "Login successful.", token: makeToken(user), user: safeUser(user) });
  } catch (error) { next(error); }
}

export async function me(req, res) {
  res.json({ user: safeUser(req.user) });
}

export async function applyEvaluator(req, res, next) {
  try {
    if (req.user.role !== "evaluator") return res.status(403).json({ message: "Evaluator accounts only." });
    const application = await EvaluatorApplication.findOne({ user: req.user._id });
    if (!application) return res.status(404).json({ message: "Application not found." });
    res.json({ application });
  } catch (error) { next(error); }
}
