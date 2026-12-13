import EvaluatorApplication from "../models/EvaluatorApplication.js";
import Submission from "../models/Submission.js";
import Evaluation from "../models/Evaluation.js";
import Post from "../models/Post.js";

export async function evaluatorDashboard(req, res, next) {
  try {
    const assigned = await Submission.find({ assignedTo: req.user._id }).populate("student", "name email").sort({ createdAt: -1 });
    const evaluations = await Evaluation.find({ evaluator: req.user._id });
    res.json({
      stats: { total: assigned.length, pending: assigned.filter(s => s.status !== "evaluated").length, completed: evaluations.length },
      submissions: assigned
    });
  } catch (error) { next(error); }
}

export async function evaluate(req, res, next) {
  try {
    const { marks, feedback } = req.body;
    const score = Number(marks);
    if (!Number.isFinite(score) || score < 0 || score > 10 || !feedback?.trim()) return res.status(400).json({ message: "Enter marks from 0 to 10 and feedback." });
    const submission = await Submission.findOne({ _id: req.params.id, assignedTo: req.user._id });
    if (!submission) return res.status(404).json({ message: "Assigned submission not found." });
    if (await Evaluation.findOne({ submission: submission._id })) return res.status(409).json({ message: "This submission has already been evaluated." });

    const evaluation = await Evaluation.create({ submission: submission._id, evaluator: req.user._id, marks: score, feedback: feedback.trim() });
    submission.status = "evaluated";
    await submission.save();

    if (score >= 8) {
      const files = submission.files?.length
        ? submission.files
        : [{ url: submission.fileUrl, name: submission.fileName, type: submission.fileType }];
      await Post.create({
        student: submission.student, submission: submission._id, evaluation: evaluation._id,
        subject: submission.subject, topic: submission.topic,
        fileUrl: submission.fileUrl, fileType: submission.fileType, files,
        marks: score, feedback: feedback.trim()
      });
    }
    res.json({ message: score >= 8 ? "Evaluation saved and answer published." : "Evaluation saved. Answer remains private.", evaluation });
  } catch (error) { next(error); }
}
