import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UploadCloud, FileText, Clock3, Award, ArrowRight, CheckCircle2 } from "lucide-react";
import { api, getFileUrl } from "../api";
import { useAuth } from "../AuthContext";

export default function Student() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [form, setForm] = useState({ subject:"", topic:"", question:"", description:"" });
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() { try { const data = await api("/submissions/mine"); setSubmissions(data.submissions); } catch(e) { setMessage(e.message); } }
  useEffect(() => { load(); }, []);
  function chooseFiles(e) {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 10) {
      setFiles([]);
      setMessage("Choose up to 10 answer files.");
      e.target.value = "";
      return;
    }
    setFiles(selectedFiles);
    setMessage("");
  }
  async function submit(e) {
    e.preventDefault(); if (!files.length) return setMessage("Choose at least one PDF or image.");
    setBusy(true); setMessage("");
    const body = new FormData(); Object.entries(form).forEach(([k,v]) => body.append(k,v)); files.forEach(file => body.append("answer", file));
    try { const data = await api("/submissions", { method:"POST", body }); setMessage(data.message); setForm({ subject:"", topic:"", question:"", description:"" }); setFiles([]); e.target.reset(); load(); }
    catch(err) { setMessage(err.message); } finally { setBusy(false); }
  }
  const published = submissions.filter(s => s.evaluation?.marks >= 8).length;
  const evaluated = submissions.filter(s => s.evaluation).length;
  return <div className="dashboard-wrap">
    <div className="dashboard-heading"><div><div className="eyebrow">STUDENT WORKSPACE</div><h1>Good to see you, {user?.name?.split(" ")[0]}.</h1><p>Your next improvement starts with one answer.</p></div><Link to="/" className="btn btn-ghost">Explore community <ArrowRight size={16}/></Link></div>
    <div className="stats-grid"><Stat icon={<FileText/>} label="Total submissions" value={submissions.length}/><Stat icon={<Clock3/>} label="Evaluated" value={evaluated}/><Stat icon={<Award/>} label="Published answers" value={published}/><Stat icon={<CheckCircle2/>} label="Preparation" value={user?.preparation || "Add goal"}/></div>
    <div className="dashboard-columns"><section className="panel"><div className="panel-heading"><div><h2>Upload an answer</h2><p>Share handwritten answers for evaluation.</p></div><span className="panel-icon"><UploadCloud/></span></div><form className="form-stack" onSubmit={submit}><div className="form-grid"><Field label="Subject" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="Operating Systems" required/><Field label="Topic" value={form.topic} onChange={e=>setForm({...form,topic:e.target.value})} placeholder="Process scheduling" required/></div><Field label="Question (optional)" value={form.question} onChange={e=>setForm({...form,question:e.target.value})} placeholder="Write the question you answered"/><Field label="Note for evaluator (optional)" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Any context about your answer"/><label className="upload-drop"><UploadCloud size={25}/><b>{files.length === 1 ? files[0].name : files.length ? `${files.length} files selected` : "Choose answer sheets"}</b><span>PDF, JPG, PNG or WEBP · Up to 10 files · Maximum 10 MB each</span><input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" multiple onChange={chooseFiles}/></label>{message && <div className="alert">{message}</div>}<button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Uploading…" : "Submit for evaluation"} <ArrowRight size={16}/></button></form></section>
    <section className="panel submissions-panel"><div className="panel-heading"><div><h2>My submissions</h2><p>Track every answer you've shared.</p></div><span className="count-badge">{submissions.length}</span></div>{submissions.length ? submissions.map(s=><div className="submission-row" key={s._id}><div className="file-square"><FileText/></div><div className="submission-info"><b>{s.topic}</b><span>{s.subject} · {new Date(s.createdAt).toLocaleDateString()}</span><small>{s.assignedTo ? `Evaluator: ${s.assignedTo.name}` : "Waiting for evaluator assignment"}</small></div><div className="submission-result">{s.evaluation ? <b className={s.evaluation.marks >= 8 ? "good-score" : ""}>{s.evaluation.marks}/10</b> : <span className="status-tag">{s.status}</span>}{(s.files?.length ? s.files : [{ url: s.fileUrl }]).map((file, index) => <a href={getFileUrl(file.url)} target="_blank" rel="noreferrer" key={`${file.url || file.name || "file"}-${index}`}>{s.files?.length > 1 ? `View ${index + 1}` : "View"}</a>)}</div></div>) : <div className="empty-small"><FileText/><p>Your submitted answers will appear here.</p></div>}</section></div>
  </div>;
}
function Field({ label, ...props }) { return <label className="field"><span>{label}</span><input {...props}/></label>; }
function Stat({ icon, label, value }) { return <div className="stat-card"><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span><b>{value}</b></div>; }
