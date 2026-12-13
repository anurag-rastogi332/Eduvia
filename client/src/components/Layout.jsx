import React from "react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Compass,
  FileText,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X
} from "lucide-react";
import { useAuth } from "../AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate("/");
    setSidebarOpen(false);
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return <div className="app-shell">
    <header className="topbar">
      <button className="mobile-menu icon-btn" aria-label="Toggle navigation" onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? <X size={20}/> : <Menu size={20}/>}
      </button>
      <Link to="/" className="brand">
        <span className="brand-mark"><BookOpen size={19}/></span>
        <span>eduvia<span className="brand-dot">.</span></span>
      </Link>
      <nav className="topbar-links" aria-label="Main navigation">
        <NavLink to="/" end><Home size={16}/>Home</NavLink>
        <a href="/#feed"><Compass size={16}/>Explore</a>
      </nav>
      <div className="topbar-actions">
        {user ? <>
          {user.role === "student" && <Link className="topbar-user" to={`/profile/${user._id}`}>
            <span className="avatar avatar-small">{user.name?.[0] || "S"}</span>
            <span>{user.name?.split(" ")[0]}</span>
          </Link>}
          <button className="icon-btn logout-button" title="Log out" aria-label="Log out" onClick={signOut}><LogOut size={18}/></button>
        </> : <>
          <Link to="/login" className="nav-login">Log in</Link>
          <Link to="/register" className="btn btn-primary btn-small">Join Eduvia</Link>
        </>}
      </div>
    </header>

    {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={closeSidebar}/>}
    <aside className={sidebarOpen ? "sidebar sidebar-open" : "sidebar"}>
      <div className="sidebar-section-label">Workspace</div>
      <NavLink to="/" end onClick={closeSidebar}><Home size={17}/>Home</NavLink>
      <a href="/#feed" onClick={closeSidebar}><Compass size={17}/>Explore answers</a>
      {user?.role === "student" && <>
        <NavLink to="/student" onClick={closeSidebar}><GraduationCap size={17}/>Student dashboard</NavLink>
        <NavLink to={`/profile/${user._id}`} onClick={closeSidebar}><UserRound size={17}/>My profile</NavLink>
      </>}
      {user?.role === "evaluator" && <>
        <NavLink to={user.isApproved ? "/evaluator" : "/evaluator-status"} onClick={closeSidebar}><FileText size={17}/>{user.isApproved ? "Evaluator desk" : "Application status"}</NavLink>
      </>}
      {user?.role === "admin" && <NavLink to="/admin" onClick={closeSidebar}><ShieldCheck size={17}/>Admin panel</NavLink>}
      {!user && <>
        <NavLink to="/login" onClick={closeSidebar}><UserRound size={17}/>Log in</NavLink>
        <NavLink to="/register" onClick={closeSidebar}><GraduationCap size={17}/>Create account</NavLink>
      </>}
      {user && <div className="sidebar-account">
        <span className="avatar">{user.name?.[0] || "U"}</span>
        <span><strong>{user.name}</strong><small>{user.role}</small></span>
      </div>}
      <div className="sidebar-note">
        <span className="sidebar-note-icon"><BookOpen size={18}/></span>
        <strong>Learn one answer at a time.</strong>
        <span>Practice, get feedback, and grow with Eduvia.</span>
      </div>
    </aside>

    <main>{children}</main>
    <footer className="footer"><span>© 2026 Eduvia</span><span>Write. Learn. Share. Grow.</span></footer>
  </div>;
}
