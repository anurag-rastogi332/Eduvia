import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Setting from "../models/Setting.js";
import EvaluatorApplication from "../models/EvaluatorApplication.js";
import Submission from "../models/Submission.js";
import Evaluation from "../models/Evaluation.js";

export async function dashboard(req, res, next) {
  try {
    const [students, evaluators, pendingApplications, submissions, pendingSubmissions, evaluations] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "evaluator", isApproved: true }),
      EvaluatorApplication.countDocuments({ status: "pending" }),
      Submission.countDocuments(),
      Submission.countDocuments({ assignedTo: null }),
      Evaluation.countDocuments()
    ]);
    res.json({ stats: { students, evaluators, pendingApplications, submissions, pendingSubmissions, evaluations } });
  } catch (error) { next(error); }
}

export async function applications(req, res, next) {
  try {
    const applications = await EvaluatorApplication.find().populate("user", "name email createdAt").sort({ createdAt: -1 });
    res.json({ applications });
  } catch (error) { next(error); }
}

export async function reviewApplication(req, res, next) {
  try {
    const { status, adminNote } = req.body;
    if (!["approved", "rejected", "more_info"].includes(status)) return res.status(400).json({ message: "Invalid application status." });
    const application = await EvaluatorApplication.findById(req.params.id);
    if (!application) return res.status(404).json({ message: "Application not found." });
    application.status = status;
    application.adminNote = adminNote || "";
    await application.save();
    const user = await User.findById(application.user);
    user.isApproved = status === "approved";
    await user.save();
    res.json({ message: `Application ${status}.`, application });
  } catch (error) { next(error); }
}

export async function allSubmissions(req, res, next) {
  try {
    const submissions = await Submission.find().populate("student", "name email").populate("assignedTo", "name email").sort({ createdAt: -1 });
    res.json({ submissions });
  } catch (error) { next(error); }
}

export async function assignSubmission(req, res, next) {
  try {
    const { evaluatorId } = req.body;
    const evaluator = await User.findOne({ _id: evaluatorId, role: "evaluator", isApproved: true });
    if (!evaluator) return res.status(400).json({ message: "Select an approved evaluator." });
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ message: "Submission not found." });
    if (await Evaluation.findOne({ submission: submission._id })) return res.status(409).json({ message: "Already evaluated." });
    submission.assignedTo = evaluator._id;
    submission.status = "assigned";
    await submission.save();
    res.json({ message: "Submission assigned successfully.", submission });
  } catch (error) { next(error); }
}

export async function listEvaluators(req, res, next) {
  try {
    const evaluators = await User.find({ role: "evaluator" }).select("name email isApproved createdAt");
    res.json({ evaluators });
  } catch (error) { next(error); }
}

export async function changeAdminCode(req, res, next) {
  try {
    const { currentCode, newCode } = req.body;
    if (!newCode || newCode.length < 8) return res.status(400).json({ message: "New secret must be at least 8 characters." });
    let setting = await Setting.findOne({ key: "adminRegistrationCode" });
    if (!setting || !(await bcrypt.compare(currentCode || "", setting.valueHash))) return res.status(400).json({ message: "Current secret code is incorrect." });
    setting.valueHash = await bcrypt.hash(newCode, 12);
    await setting.save();
    res.json({ message: "Admin registration secret updated." });
  } catch (error) { next(error); }
}
