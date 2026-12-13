import React from "react";
import { useState } from "react";
import { Heart, MessageCircle, Bookmark, GraduationCap, FileText, Send } from "lucide-react";
import { api, getFileUrl } from "../api";
import { useAuth } from "../AuthContext";

function isImage(file) {
  return file.type?.startsWith("image/") || /\.(jpe?g|png|webp)(?:[?#]|$)/i.test(file.url || "");
}

export default function PostCard({ post, refresh }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(user ? post.likes?.some(id => String(id) === user._id) : false);
  const [likes, setLikes] = useState(post.likes?.length || 0);
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const files = post.files?.length ? post.files : post.fileUrl ? [{ url: post.fileUrl, type: post.fileType }] : [];
  const imageFiles = files.filter(isImage);
  const otherFiles = files.filter(file => !isImage(file));
  async function like() {
    if (!user) return alert("Please log in to like an answer.");
    try { const data = await api(`/submissions/posts/${post._id}/like`, { method: "POST" }); setLiked(data.liked); setLikes(data.likes); }
    catch (e) { alert(e.message); }
  }
  async function addComment(e) {
    e.preventDefault();
    if (!user) return alert("Please log in to comment.");
    try { setBusy(true); await api(`/submissions/posts/${post._id}/comments`, { method: "POST", body: JSON.stringify({ text: comment }) }); setComment(""); setShowComments(true); refresh(); }
    catch (e) { alert(e.message); } finally { setBusy(false); }
  }
  return <article className="post-card">
    <div className="post-author">
      <div className="avatar">{post.student?.name?.[0] || "S"}</div>
      <div className="author-info"><strong>{post.student?.name || "Eduvia student"}</strong><span>{post.student?.preparation || post.student?.college || "Student"} · {new Date(post.createdAt).toLocaleDateString()}</span></div>
      <span className="score-pill"><span>★</span> {post.marks}/10</span>
    </div>
    <div className="post-copy">
      <div className="post-tags"><span>{post.subject}</span><span>{post.topic}</span><span className="approved-tag">Teacher evaluated</span></div>
      <h3>{post.topic}</h3>
      <p>{post.feedback || "A strong answer shared with the Eduvia learning community."}</p>
      {imageFiles.length > 0 && <div className="post-image-grid">{imageFiles.map((file, index) => {
        const key = `${file.url || file.name || "image"}-${index}`;
        return failedImages[key]
          ? <div className="post-image-unavailable" key={key}>Image could not be loaded.</div>
          : <a className="post-image-link" href={getFileUrl(file.url)} target="_blank" rel="noreferrer" key={key}><img className="post-image" src={getFileUrl(file.url)} alt={`Answer sheet ${index + 1} for ${post.topic}`} loading="lazy" onError={() => setFailedImages(current => ({ ...current, [key]: true }))}/></a>;
      })}</div>}
      {otherFiles.map((file, index) => <a className="answer-preview" href={getFileUrl(file.url)} target="_blank" rel="noreferrer" key={`${file.url || file.name || "file"}-${index}`}><span className="file-icon"><FileText/></span><span><strong>View evaluated answer</strong><small>Open original answer sheet</small></span><span className="view-link">View ↗</span></a>)}
    </div>
    <div className="post-actions">
      <button className={liked ? "action active" : "action"} onClick={like}><Heart size={18} fill={liked ? "currentColor" : "none"}/> {likes} Likes</button>
      <button className="action" onClick={() => setShowComments(!showComments)}><MessageCircle size={18}/> {post.comments?.length || 0} Comments</button>
      <button className="action" onClick={() => user ? alert("Bookmark feature can be added in the next iteration.") : alert("Please log in first.")}><Bookmark size={18}/> Save</button>
    </div>
    {showComments && <div className="comments-area">{(post.comments || []).map((c, i) => <p className="comment-line" key={i}><b>{c.user?.name || "Student"}:</b> {c.text}</p>)}<form className="comment-form" onSubmit={addComment}><input value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a thoughtful comment…" required/><button className="icon-btn" disabled={busy}><Send size={17}/></button></form></div>}
  </article>;
}
