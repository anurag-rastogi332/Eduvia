import React from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, GraduationCap, UserRound } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import PostCard from "../components/PostCard";

export default function Profile() {
  const { id } = useParams();
  const { user: viewer } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/submissions/profile/${id}`);
      setProfile(data.user);
      setPosts(data.posts);
      setFollowers(data.user.followers?.length || 0);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);
  useEffect(() => {
    if (profile && viewer) {
      setFollowing(profile.followers?.some(follower => String(follower) === String(viewer._id)) || false);
    }
  }, [profile, viewer]);

  async function toggleFollow() {
    if (!viewer) return;
    try {
      setBusy(true);
      const data = await api(`/submissions/users/${profile._id}/follow`, { method: "POST" });
      setFollowing(data.following);
      setFollowers(data.followers);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const isOwnProfile = viewer && String(viewer._id) === String(profile?._id);
  const canFollow = profile?.role === "student" && viewer?.role === "student" && !isOwnProfile;

  if (loading && !profile) return <div className="dashboard-wrap"><div className="empty-card">Loading profile…</div></div>;
  if (error && !profile) return <div className="dashboard-wrap"><div className="empty-card"><h2>Could not load profile</h2><p>{error}</p><Link className="btn btn-ghost" to="/">Back to feed</Link></div></div>;

  return <div className="dashboard-wrap profile-page">
    {error && <div className="alert">{error}</div>}
    <section className="profile-header panel">
      <div className="profile-cover"></div>
      <div className="profile-header-content">
        <div className="profile-avatar avatar avatar-large">{profile.name?.[0] || <UserRound/>}</div>
        <div className="profile-main-info">
          <div className="eyebrow">STUDENT PROFILE</div>
          <h1>{profile.name}</h1>
          <p>{profile.bio || profile.preparation || "Learning and sharing on Eduvia."}</p>
          <div className="profile-facts">
            {profile.college && <span><GraduationCap size={15}/>{profile.college}</span>}
            {profile.course && <span><BookOpen size={15}/>{profile.course}</span>}
          </div>
          <div className="profile-counts"><strong>{followers}</strong> followers <span>·</span> <strong>{profile.following?.length || 0}</strong> following</div>
        </div>
        <div className="profile-actions">
          {canFollow && <button className={following ? "btn btn-following" : "btn btn-primary"} onClick={toggleFollow} disabled={busy}>{busy ? "Please wait…" : following ? "Following" : "Follow"}</button>}
          {isOwnProfile && <Link className="btn btn-primary" to="/student">My dashboard <ArrowRight size={16}/></Link>}
          {!viewer && <Link className="btn btn-primary" to="/login">Log in to follow</Link>}
        </div>
      </div>
    </section>
    <section className="profile-posts">
      <div className="section-heading"><div><div className="eyebrow">COMMUNITY CONTRIBUTIONS</div><h2>Published answers</h2></div></div>
      {loading ? <div className="empty-card">Refreshing profile…</div> : posts.length ? posts.map(post => <PostCard key={post._id} post={post} refresh={load}/>) : <div className="empty-card"><BookOpen/><h3>No published answers yet.</h3><p>Answers evaluated with a score of 8 or higher appear here.</p></div>}
    </section>
  </div>;
}
