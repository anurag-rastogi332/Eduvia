import React from "react";
import { useEffect, useState } from "react";
import { ClipboardCheck, Clock3, CheckCircle2, FileText, ExternalLink, Send } from "lucide-react";
import { api, getFileUrl } from "../api";
import { useAuth } from "../AuthContext";

export function EvaluatorStatus() {
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/auth/evaluator-application").then(d=>setApplication(d.application)).catch(e=>setError(e.message)); }, []);
  const statusMessages = {
    pending: ["Your application is in review.", "Thank you for applying to guide the Eduvia learning community. An admin will review your qualifications before evaluator tools are unlocked."],
    approved: ["Your application has been approved.", "Your evaluator account is approved. You can now access the evaluator workspace."],
    rejected: ["Your application was not approved.", "Your evaluator application was rejected. Please contact the platform administrator if you need more information."],
    more_info: ["More information is needed.", "An admin has requested more information about your evaluator application. Please contact the platform administrator."]
  };
  const statusMessage = application && statusMessages[application.status];
  return <div className="status-page"><div className="status-card"><div className="status-icon"><ClipboardCheck/></div><div className="eyebrow">EVALUATOR APPLICATION</div><h1>{statusMessage?.[0] || (error ? "Unable to load application status." : "Checking your application status…")}</h1><p>{statusMessage?.[1] || (error ? "Please try again later." : "Please wait while we load your application details.")}</p>{application && <div className="application-details"><b>{application.qualification}</b><span>{application.specialization} · {application.university}</span><span>Subjects: {application.subjects.join(", ") || "Not specified"}</span><span className="status-tag">{application.status.replace("_"," ")}</span></div>}{error && <div className="alert">{error}</div>}<a className="btn btn-ghost" href="/">Back to public feed</a></div></div>;
}

export default function Evaluator() {
  const { user } = useAuth();
  const [data, setData] = useState({ stats:{}, submissions:[] });
  const [selected, setSelected] = useState(null);
  const [marks, setMarks] = useState("8");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  async function load() { try { setData(await api("/evaluator/dashboard")); } catch(e) { setMessage(e.message); } }
  useEffect(() => { load(); }, []);
  async function evaluate(e) {
    e.preventDefault();
    try { const result = await api(`/evaluator/submissions/${selected._id}/evaluate`, { method:"POST", body:JSON.stringify({ marks, feedback }) }); setMessage(result.message); setSelected(null); setFeedback(""); load(); }
    catch(e) { setMessage(e.message); }
  }
  return <div className="dashboard-wrap"><div className="dashboard-heading"><div><div className="eyebrow">EVALUATOR WORKSPACE</div><h1>Welcome, {user?.name?.split(" ")[0]}.</h1><p>Your feedback helps students write with confidence.</p></div><span className="verified-pill"><CheckCircle2 size={15}/> Approved evaluator</span></div>
    <div className="stats-grid"><Stat icon={<FileText/>} label="Assigned copies" value={data.stats.total || 0}/><Stat icon={<Clock3/>} label="Pending review" value={data.stats.pending || 0}/><Stat icon={<ClipboardCheck/>} label="Evaluated" value={data.stats.completed || 0}/></div>
    <section className="panel"><div className="panel-heading"><div><h2>Assigned answer copies</h2><p>Open a submission to review and evaluate it.</p></div></div>{message && <div className="alert">{message}</div>}{data.submissions?.length ? data.submissions.map(s=><div className="submission-row" key={s._id}><div className="file-square"><FileText/></div><div className="submission-info"><b>{s.topic}</b><span>{s.subject} · by {s.student?.name}</span><small>{new Date(s.createdAt).toLocaleDateString()}</small></div><div className="submission-result">{s.status === "evaluated" ? <span className="status-tag">Completed</span> : <button className="btn btn-primary btn-small" onClick={()=>{setSelected(s);setMessage("");}}>Evaluate</button>}</div></div>) : <div className="empty-small"><ClipboardCheck/><p>No copies assigned yet. Check back soon.</p></div>}</section>
    {selected && <div className="modal-backdrop"><div className="modal-card"><button className="modal-close" onClick={()=>setSelected(null)}>×</button><div className="eyebrow">SUBMISSION REVIEW</div><h2>{selected.topic}</h2><p>{selected.subject} · {selected.student?.name}</p>{(selected.files?.length ? selected.files : [{ url: selected.fileUrl, name: selected.fileName, type: selected.fileType }]).map((file, index, files) => <a className="answer-preview" href={getFileUrl(file.url)} target="_blank" rel="noreferrer" key={`${file.url || file.name || "file"}-${index}`}><FileText/><span><b>{files.length > 1 ? file.name || `Open answer sheet ${index + 1}` : "Open answer sheet"}</b><small>View in a new tab</small></span><ExternalLink/></a>)}<form className="form-stack" onSubmit={evaluate}><label className="field"><span>Marks out of 10</span><input type="number" min="0" max="10" step="0.5" value={marks} onChange={e=>setMarks(e.target.value)} required/></label><label className="field"><span>Detailed feedback</span><textarea rows="5" value={feedback} onChange={e=>setFeedback(e.target.value)} placeholder="What did the student do well? What can be improved?" required/></label><div className="alert">A score of 8 or above publishes this answer to the public feed.</div><button className="btn btn-primary btn-wide"><Send size={16}/> Submit evaluation</button></form></div></div>}
  </div>;
}
function Stat({icon,label,value}) { return <div className="stat-card"><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span><b>{value}</b></div>; }
