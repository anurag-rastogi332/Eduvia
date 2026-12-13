import Submission from "../models/Submission.js";
import Evaluation from "../models/Evaluation.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { uploadFile } from "../services/fileService.js";

export async function createSubmission(req, res, next) {
  try {
    const { subject, topic, question, description } = req.body;
    if (!subject?.trim() || !topic?.trim() || !req.files?.length) return res.status(400).json({ message: "Subject, topic and at least one answer file are required." });
    const files = await Promise.all(req.files.map(async uploadedFile => {
      const savedFile = await uploadFile(uploadedFile, "submissions");
      return { url: savedFile.url, name: savedFile.name, type: uploadedFile.mimetype };
    }));
    const firstFile = files[0];
    const submission = await Submission.create({
      student: req.user._id, subject: subject.trim(), topic: topic.trim(),
      question: question || "", description: description || "",
      fileUrl: firstFile.url, fileName: firstFile.name, fileType: firstFile.type, files
    });
    res.status(201).json({ message: "Answer submitted successfully.", submission });
  } catch (error) { next(error); }
}

export async function mySubmissions(req, res, next) {
  try {
    const submissions = await Submission.find({ student: req.user._id }).populate("assignedTo", "name email").sort({ createdAt: -1 });
    const evaluations = await Evaluation.find({ submission: { $in: submissions.map(s => s._id) } });
    const map = new Map(evaluations.map(e => [String(e.submission), e]));
    res.json({ submissions: submissions.map(s => ({ ...s.toObject(), evaluation: map.get(String(s._id)) || null })) });
  } catch (error) { next(error); }
}

export async function publicFeed(req, res, next) {
  try {
    const posts = await Post.find().populate("student", "name photo preparation college").sort({ createdAt: -1 }).limit(50);
    res.json({ posts });
  } catch (error) { next(error); }
}

export async function studentProfile(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select("name photo bio college course preparation role followers following createdAt");
    if (!user) return res.status(404).json({ message: "Student not found." });
    const posts = await Post.find({ student: user._id }).populate("student", "name photo preparation college").sort({ createdAt: -1 });
    res.json({ user, posts });
  } catch (error) { next(error); }
}

export async function toggleLike(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const id = String(req.user._id);
    const exists = post.likes.some(x => String(x) === id);
    if (exists) post.likes = post.likes.filter(x => String(x) !== id);
    else post.likes.push(req.user._id);
    await post.save();
    res.json({ liked: !exists, likes: post.likes.length });
  } catch (error) { next(error); }
}

export async function addComment(req, res, next) {
  try {
    const text = req.body.text?.trim();
    if (!text) return res.status(400).json({ message: "Comment cannot be empty." });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    post.comments.push({ user: req.user._id, text });
    await post.save();
    await post.populate("comments.user", "name photo");
    res.status(201).json({ comments: post.comments });
  } catch (error) { next(error); }
}

export async function toggleFollow(req, res, next) {
  try {
    if (String(req.user._id) === req.params.id) return res.status(400).json({ message: "You cannot follow yourself." });
    const target = await User.findById(req.params.id);
    if (!target || target.role !== "student") return res.status(404).json({ message: "Student not found." });
    const me = await User.findById(req.user._id);
    const exists = me.following.some(x => String(x) === String(target._id));
    if (exists) {
      me.following.pull(target._id);
      target.followers.pull(me._id);
    } else {
      me.following.addToSet(target._id);
      target.followers.addToSet(me._id);
    }
    await Promise.all([me.save(), target.save()]);
    res.json({ following: !exists, followers: target.followers.length });
  } catch (error) { next(error); }
}
