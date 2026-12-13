import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, GraduationCap, ClipboardCheck, ShieldCheck, ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../AuthContext";

const roles = [
  { id: "student", title: "Student", text: "Practice, upload answers and grow.", icon: GraduationCap },
  { id: "evaluator", title: "Evaluator", text: "Review answers and guide learners.", icon: ClipboardCheck },
  { id: "admin", title: "Admin", text: "Manage and safeguard the platform.", icon: ShieldCheck }
];

export function Register() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("student");
  const [form, setForm] = useState({ name:"", email:"", password:"", preparation:"", targetYear:"", college:"", course:"", year:"", semester:"", qualification:"", university:"", specialization:"", experience:"", subjects:"", adminCode:"" });
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      if (step === 1) {
        const data = await api("/auth/register", { method:"POST", body:JSON.stringify({ ...form, role }) });
        setMessage(data.message); setStep(2);
      } else {
        const data = await api("/auth/verify-otp", { method:"POST", body:JSON.stringify({ email:form.email, code }) });
        login(data);
        navigate(data.user.role === "student" ? "/student" : data.user.role === "admin" ? "/admin" : "/evaluator-status");
      }
    } catch (err) { setMessage(err.message); } finally { setBusy(false); }
  }
  return <AuthShell title={step === 1 ? "Find your place to grow." : "Verify your email."} subtitle={step === 1 ? "One community. Three ways to make an impact." : `We sent a 6-digit code to ${form.email}. In development, check the server terminal if SMTP is not configured.`}>
    {step === 1 ? <form onSubmit={submit} className="form-stack">
      <label className="field-label">I want to join as</label>
      <div className="role-options">{roles.map(item => { const Icon = item.icon; return <button type="button" key={item.id} onClick={() => setRole(item.id)} className={role === item.id ? "role-option selected" : "role-option"}><Icon/><b>{item.title}</b><small>{item.text}</small></button>; })}</div>
      <div className="form-grid">{role !== "admin" && <Field label="Full name" name="name" value={form.name} onChange={change} required/>}<Field label="Email address" name="email" type="email" value={form.email} onChange={change} required/><Field label="Password (8+ characters)" name="password" type="password" value={form.password} onChange={change} required/></div>
      {role === "student" && <><div className="form-divider">Your learning goals</div><Field label="What are you preparing for?" name="preparation" value={form.preparation} onChange={change} placeholder="e.g. University exams, GATE, UPSC"/><div className="form-grid"><Field label="Target year" name="targetYear" value={form.targetYear} onChange={change} placeholder="2027"/><Field label="College / University" name="college" value={form.college} onChange={change}/><Field label="Course" name="course" value={form.course} onChange={change} placeholder="B.Tech CSE"/><Field label="Current year / semester" name="year" value={form.year} onChange={change}/></div></>}
      {role === "evaluator" && <><div className="form-divider">Professional qualifications</div><div className="form-grid"><Field label="Highest qualification" name="qualification" value={form.qualification} onChange={change} required/><Field label="University" name="university" value={form.university} onChange={change} required/><Field label="Specialization" name="specialization" value={form.specialization} onChange={change} required/><Field label="Teaching experience" name="experience" value={form.experience} onChange={change} placeholder="e.g. 3 years"/></div><Field label="Subjects you can evaluate (comma separated)" name="subjects" value={form.subjects} onChange={change} placeholder="DBMS, Operating Systems, C++"/><p className="form-hint">After email verification, your application will be reviewed by an admin. Upload certificates from your evaluator application process.</p></>}
      {role === "admin" && <><div className="form-divider">Admin authorization</div><Field label="Admin secret code" name="adminCode" type="password" value={form.adminCode} onChange={change} required/><p className="form-hint">Enter the admin secret code. After verifying the email OTP, you will go to the admin panel.</p></>}
      {message && <div className="alert">{message}</div>}<button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Please wait…" : "Continue to verification"} <ArrowRight size={17}/></button>
    </form> : <form onSubmit={submit} className="form-stack"><div className="otp-icon"><Mail/></div><Field label="6-digit verification code" name="code" value={code} onChange={e => setCode(e.target.value)} placeholder="000000" required/><p className="form-hint">The code expires after 10 minutes.</p>{message && <div className="alert">{message}</div>}<button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Verifying…" : "Verify and create account"}</button><button type="button" className="text-button" onClick={() => setStep(1)}> <ArrowLeft size={14}/> Back to details</button></form>}
    <p className="auth-switch">Already part of Eduvia? <Link to="/login">Log in</Link></p>
  </AuthShell>;
}

export function Login() {
  const [form, setForm] = useState({ email:"", password:"" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { const data = await api("/auth/login", { method:"POST", body:JSON.stringify(form) }); login(data); navigate(data.user.role === "student" ? "/student" : data.user.role === "admin" ? "/admin" : data.user.isApproved ? "/evaluator" : "/evaluator-status"); }
    catch (err) { setMessage(err.message); } finally { setBusy(false); }
  }
  return <AuthShell title="Welcome back." subtitle="Pick up where your learning journey left off."><form onSubmit={submit} className="form-stack"><Field label="Email address" name="email" type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} required/><Field label="Password" name="password" type="password" value={form.password} onChange={e => setForm({...form,password:e.target.value})} required/>{message && <div className="alert">{message}</div>}<button className="btn btn-primary btn-wide" disabled={busy}>{busy ? "Signing in…" : "Log in"} <ArrowRight size={17}/></button></form><p className="auth-switch">New to Eduvia? <Link to="/register">Create an account</Link></p></AuthShell>;
}

function Field({ label, ...props }) { return <label className="field"><span>{label}</span><input {...props}/></label>; }
function AuthShell({ title, subtitle, children }) { return <div className="auth-page"><div className="auth-brand"><Link to="/" className="brand"><span className="brand-mark"><BookOpen size={20}/></span><span>eduvia<span className="brand-dot">.</span></span></Link><Link to="/" className="back-home"><ArrowLeft size={15}/> Back to explore</Link></div><div className="auth-card"><div className="auth-heading"><div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h1>{title}</h1><p>{subtitle}</p></div>{children}</div><div className="auth-bottom">Write. Learn. Share. Grow.</div></div>; }
