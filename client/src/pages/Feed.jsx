import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Users, Award, Sparkles, SlidersHorizontal } from "lucide-react";
import { api } from "../api";
import PostCard from "../components/PostCard";
import { useAuth } from "../AuthContext";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();
  async function load() {
    try { const data = await api("/submissions/feed"); setPosts(data.posts); setError(""); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  return <div className="page-wrap">
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> A community for better answers</div><h1>Your hard work deserves<br/><span>to be seen.</span></h1><p>Share handwritten answers, get meaningful teacher feedback, and learn from students who are raising the bar.</p><div className="hero-actions"><Link to={user ? "/student" : "/register"} className="btn btn-primary">Start your journey <ArrowRight size={17}/></Link><a href="#feed" className="btn btn-ghost">Explore answers</a></div><div className="hero-proof"><div className="proof-avatars"><i>A</i><i>P</i><i>R</i><i>+</i></div><span>A thoughtful space to learn together</span></div></div>
      <div className="hero-art"><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="paper-stack"><div className="paper-top"><span className="paper-label">ANSWER REVIEW</span><div className="paper-lines"><i/><i/><i/><i/><i/></div><div className="paper-check">✓</div><div className="paper-grade">9<span>/10</span></div><small>Excellent work</small></div></div><div className="floating-note note-one"><Award size={17}/><span><b>Teacher reviewed</b><small>Thoughtful feedback</small></span></div><div className="floating-note note-two"><BookOpen size={17}/><span><b>Keep learning</b><small>One answer at a time</small></span></div></div>
    </section>
    <section className="value-strip"><div><BookOpen/><span><b>Write with purpose</b><small>Share your practice</small></span></div><div><Award/><span><b>Get evaluated</b><small>Learn from feedback</small></span></div><div><Users/><span><b>Grow together</b><small>Learn as a community</small></span></div></section>
    <div className="feed-layout" id="feed">
      <aside className="side-card profile-side">{user ? <><div className="side-cover"></div><div className="avatar avatar-large">{user.name[0]}</div><h3>{user.name}</h3><p>{user.preparation || user.role}</p><div className="side-stats"><span><b>{user.followers?.length || 0}</b> followers</span><span><b>{user.following?.length || 0}</b> following</span></div><Link to={user.role === "student" ? "/student" : user.role === "admin" ? "/admin" : "/evaluator"} className="side-link">Open dashboard <ArrowRight size={14}/></Link></> : <><div className="side-icon"><BookOpen/></div><h3>Your learning space</h3><p>Join a community that values clear thinking and great answers.</p><Link to="/register" className="side-link">Create an account <ArrowRight size={14}/></Link></>}</aside>
      <section className="feed-main"><div className="section-heading"><div><div className="eyebrow">COMMUNITY SHOWCASE</div><h2>Answers worth learning from</h2><p>Reviewed by educators. Shared by students.</p></div><button className="filter-button"><SlidersHorizontal size={16}/> Latest</button></div>
      {loading ? <div className="empty-card">Loading the community feed…</div> : error ? <div className="empty-card">{error}</div> : posts.length ? posts.map(post => <PostCard key={post._id} post={post} refresh={load}/>) : <div className="empty-card"><div className="empty-icon"><BookOpen/></div><h3>The first great answer starts here.</h3><p>No evaluated answers have been published yet. Submit a strong answer and help start the community.</p><Link className="btn btn-primary" to="/register">Join Eduvia</Link></div>}
      </section>
      <aside className="right-side"><div className="side-card community-card"><div className="eyebrow">THE EDUVIA WAY</div><h3>Better answers, better understanding.</h3><p>Every published answer has been reviewed by an approved evaluator.</p><div className="mini-rule"></div><span className="community-point"><Award size={16}/> Quality over quantity</span><span className="community-point"><Users size={16}/> Learn from peers</span><span className="community-point"><BookOpen size={16}/> Improve every day</span></div><div className="side-quote">“Progress is built one thoughtful answer at a time.”</div></aside>
    </div>
  </div>;
}
