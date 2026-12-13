import React from "react";
import { useEffect, useState } from "react";
import { Users, GraduationCap, ClipboardCheck, FileText, ShieldCheck, Check, X, RefreshCw } from "lucide-react";
import { api } from "../api";

export default function Admin() {
  const [stats,setStats] = useState({});
  const [applications,setApplications] = useState([]);
  const [submissions,setSubmissions] = useState([]);
  const [evaluators,setEvaluators] = useState([]);
  const [tab,setTab] = useState("overview");
  const [message,setMessage] = useState("");
  const [codeForm,setCodeForm] = useState({currentCode:"",newCode:""});
  async function load() {
    try {
      const [d,a,s,e] = await Promise.all([api("/admin/dashboard"),api("/admin/applications"),api("/admin/submissions"),api("/admin/evaluators")]);
      setStats(d.stats); setApplications(a.applications); setSubmissions(s.submissions); setEvaluators(e.evaluators);
    } catch(err) { setMessage(err.message); }
  }
  useEffect(()=>{load();},[]);
  async function review(id,status) {
    try { const d=await api(`/admin/applications/${id}`,{method:"PATCH",body:JSON.stringify({status})}); setMessage(d.message); load(); }
    catch(e){setMessage(e.message);}
  }
  async function assign(id,evaluatorId) {
    try { const d=await api(`/admin/submissions/${id}/assign`,{method:"PATCH",body:JSON.stringify({evaluatorId})}); setMessage(d.message); load(); }
    catch(e){setMessage(e.message);}
  }
  async function changeCode(e) {
    e.preventDefault();
    try { const d=await api("/admin/settings/admin-code",{method:"PATCH",body:JSON.stringify(codeForm)}); setMessage(d.message); setCodeForm({currentCode:"",newCode:""}); }
    catch(err){setMessage(err.message);}
  }
  return <div className="dashboard-wrap"><div className="dashboard-heading"><div><div className="eyebrow">PLATFORM CONTROL CENTER</div><h1>Admin overview.</h1><p>Keep the Eduvia community organized, safe and growing.</p></div><button className="btn btn-ghost" onClick={load}><RefreshCw size={16}/> Refresh data</button></div>
    <div className="admin-tabs">{[["overview","Overview"],["applications","Evaluator applications"],["submissions","Assignments"],["settings","Security settings"]].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}</button>)}</div>
    {message && <div className="alert">{message}</div>}
    {tab==="overview" && <div className="stats-grid"><Stat icon={<Users/>} label="Students" value={stats.students||0}/><Stat icon={<GraduationCap/>} label="Approved evaluators" value={stats.evaluators||0}/><Stat icon={<ClipboardCheck/>} label="Pending applications" value={stats.pendingApplications||0}/><Stat icon={<FileText/>} label="Submissions" value={stats.submissions||0}/><Stat icon={<ShieldCheck/>} label="Unassigned copies" value={stats.pendingSubmissions||0}/><Stat icon={<Check/>} label="Evaluations" value={stats.evaluations||0}/></div>}
    {tab==="applications" && <section className="panel"><div className="panel-heading"><div><h2>Evaluator applications</h2><p>Review qualifications before granting access.</p></div></div>{applications.map(a=><div className="admin-row" key={a._id}><div className="avatar">{a.user?.name?.[0]||"E"}</div><div className="admin-row-main"><b>{a.user?.name}</b><span>{a.user?.email}</span><small>{a.qualification} · {a.specialization} · {a.university}</small><small>Subjects: {a.subjects.join(", ")||"Not specified"}</small><span className="status-tag">{a.status}</span></div><div className="admin-actions"><button className="btn btn-primary btn-small" onClick={()=>review(a._id,"approved")}><Check size={14}/> Approve</button><button className="btn btn-danger btn-small" onClick={()=>review(a._id,"rejected")}><X size={14}/> Reject</button></div></div>)}</section>}
    {tab==="submissions" && <section className="panel"><div className="panel-heading"><div><h2>Submission assignment</h2><p>Assign pending student copies to approved evaluators.</p></div></div>{submissions.map(s=><div className="admin-row" key={s._id}><div className="file-square"><FileText/></div><div className="admin-row-main"><b>{s.topic}</b><span>{s.subject} · {s.student?.name}</span><small>{s.assignedTo ? `Assigned to ${s.assignedTo.name}` : "Unassigned"}</small><span className="status-tag">{s.status}</span></div>{!s.assignedTo && <select className="assign-select" defaultValue="" onChange={e=>e.target.value && assign(s._id,e.target.value)}><option value="">Assign evaluator…</option>{evaluators.filter(x=>x.isApproved).map(ev=><option key={ev._id} value={ev._id}>{ev.name}</option>)}</select>}</div>)}</section>}
    {tab==="settings" && <section className="panel settings-panel"><div className="panel-heading"><div><h2>Admin registration secret</h2><p>Rotate the code required for new admin registration.</p></div><ShieldCheck/></div><form className="form-stack" onSubmit={changeCode}><Field label="Current secret code" type="password" value={codeForm.currentCode} onChange={e=>setCodeForm({...codeForm,currentCode:e.target.value})} required/><Field label="New secret code (minimum 8 characters)" type="password" value={codeForm.newCode} onChange={e=>setCodeForm({...codeForm,newCode:e.target.value})} required/><button className="btn btn-primary">Update secret code</button></form><p className="form-hint">The secret is stored as a bcrypt hash. It is never displayed back in the dashboard.</p></section>}
  </div>;
}
function Stat({icon,label,value}) {return <div className="stat-card"><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span><b>{value}</b></div>;}
function Field({label,...props}) {return <label className="field"><span>{label}</span><input {...props}/></label>;}
