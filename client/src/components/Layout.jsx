import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { BookOpen, Search, Bell, Plus, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  function signOut() { logout(); navigate("/"); }
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark"><BookOpen size={20}/></span><span>eduvia<span className="brand-dot">.</span></span></Link>
      <div className="search-box"><Search size={17}/><span>Discover answers, students and topics</span></div>
      <button className="mobile-menu icon-btn" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      <nav className={open ? "nav-links nav-open" : "nav-links"}>
        <NavLink to="/">Explore</NavLink>
        {user && user.role === "student" && <NavLink to="/student">My dashboard</NavLink>}
        {user && user.role === "evaluator" && <NavLink to="/evaluator">Evaluator desk</NavLink>}
        {user && user.role === "admin" && <NavLink to="/admin">Admin panel</NavLink>}
        {user ? <><span className="nav-user">{user.name.split(" ")[0]}</span><button className="icon-btn" title="Log out" onClick={signOut}><LogOut size={18}/></button></> : <><Link to="/login" className="nav-login">Log in</Link><Link to="/register" className="btn btn-primary btn-small">Join Eduvia</Link></>}
      </nav>
    </header>
    <main>{children}</main>
    <footer className="footer"><span>© 2026 Eduvia</span><span>Write. Learn. Share. Grow.</span><span>Built for better answers.</span></footer>
  </div>;
}
