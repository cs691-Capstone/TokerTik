import { useCallback, useEffect, useState } from "react";
import { api, assetUrl } from "../api.js";
import AdminIcon from "../components/AdminIcon.jsx";
import { ago } from "../format.js";
import { shareLink } from "../share.js";
import { renderHashtags } from "../hashtags.jsx";

function ProfilePostCard({ item, own, isSaved, onDetail, onSave, onChanged, onToast, onHashtag, appeal }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title: item.title, url: item.url || "", body: item.body || "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [appealing, setAppealing] = useState(false);
  const [appealReason, setAppealReason] = useState("");
  const [appealSaving, setAppealSaving] = useState(false);
  const [appealError, setAppealError] = useState("");

  async function submitAppeal(e) {
    e.preventDefault();
    setAppealSaving(true);
    setAppealError("");
    try {
      await api.post("/appeals", { targetType: "Post", targetId: item._id, reason: appealReason.trim() });
      setAppealing(false);
      onToast("Appeal submitted.");
      onChanged();
    } catch (err) {
      setAppealError(err.message);
    } finally {
      setAppealSaving(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.put(`/posts/${item._id}`, form);
      setEditing(false);
      onToast("Post updated.");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleShare() {
    const link = `${location.origin}${location.pathname}#post-${item._id}`;
    const result = await shareLink(link, item.title);
    if (result === "copied") onToast("Post link copied.");
    else if (result === "failed") onToast(`Copy this link: ${link}`);
  }

  async function handleDelete() {
    if (!window.confirm("Delete this post? This can't be undone.")) return;
    try {
      await api.delete(`/posts/${item._id}`);
      onToast("Post deleted.");
      onChanged();
    } catch (err) {
      onToast(err.message);
    }
  }

  if (item.isRemoved) {
    return (
      <article className="profile-post profile-post-removed">
        <div className="profile-post-copy">
          <div className="fine"><span className="status status-rejected">Removed by a moderator</span> · {ago(item.createdAt)}</div>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
          {appeal ? (
            <p className="fine">Appeal {appeal.status}{appeal.resolutionNote ? `: ${appeal.resolutionNote}` : ""}</p>
          ) : appealing ? (
            <form onSubmit={submitAppeal} className="profile-edit-form">
              <label htmlFor={`appeal-${item._id}`}>Why should this be restored?</label>
              <textarea id={`appeal-${item._id}`} required minLength={10} maxLength={1000} value={appealReason} onChange={(e) => setAppealReason(e.target.value)} />
              <div className="form-error" role="alert">{appealError}</div>
              <div className="post-actions">
                <button className="button green" disabled={appealSaving}>Submit appeal</button>
                <button type="button" className="button" onClick={() => setAppealing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <button className="button" onClick={() => setAppealing(true)}>Appeal removal</button>
          )}
        </div>
      </article>
    );
  }

  if (editing) {
    return (
      <article className="profile-post profile-post-editing">
        <form onSubmit={handleSave} className="profile-edit-form">
          <label htmlFor={`edit-title-${item._id}`}>Title</label>
          <input id={`edit-title-${item._id}`} value={form.title} minLength={5} maxLength={180} required onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <label htmlFor={`edit-url-${item._id}`}>Link (optional)</label>
          <input id={`edit-url-${item._id}`} type="url" value={form.url} placeholder="https://" onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} />
          <label htmlFor={`edit-body-${item._id}`}>Your thoughts</label>
          <textarea id={`edit-body-${item._id}`} maxLength={5000} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} />
          <div className="form-error" role="alert">{error}</div>
          <div className="post-actions">
            <button className="button green" disabled={saving}>Save</button>
            <button type="button" className="button" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className="profile-post">
      <div className="mini-score">⌃<strong>{item.voteScore}</strong>⌄</div>
      <div className="profile-post-copy">
        <div className="fine"><span className={`topic-pill ${item.type === "text" ? "sand" : ""}`}>{item.type === "text" ? "Discussion" : "Link"}</span> <span className="topic-pill">{item.topic}</span> · {ago(item.createdAt)}</div>
        <h3><button onClick={() => onDetail(item._id)}>{item.title}</button></h3>
        <p>{renderHashtags(item.body, onHashtag)}</p>
        <div className="post-actions">
          <button onClick={() => onDetail(item._id)}>▢ View discussion</button>
          <button onClick={handleShare}>↥ Share</button>
          {own && <button onClick={() => onSave(item, !isSaved)}>{isSaved ? "▣ Unsave" : "♧ Save"}</button>}
          {own && (
            <>
              <button onClick={() => setEditing(true)}><AdminIcon name="edit" /> Edit</button>
              <button onClick={handleDelete}><AdminIcon name="trash" /> Delete</button>
            </>
          )}
        </div>
      </div>
      {item.imageUrl && (item.mediaType === "video"
        ? <video className="profile-thumb" src={assetUrl(item.imageUrl)} controls />
        : <img className="profile-thumb" src={assetUrl(item.imageUrl)} alt="" />)}
    </article>
  );
}

function ProfileCommentCard({ item, appeal, onDetail, onToast, onChanged }) {
  const [appealing, setAppealing] = useState(false);
  const [appealReason, setAppealReason] = useState("");
  const [appealSaving, setAppealSaving] = useState(false);
  const [appealError, setAppealError] = useState("");

  async function submitAppeal(e) {
    e.preventDefault();
    setAppealSaving(true);
    setAppealError("");
    try {
      await api.post("/appeals", { targetType: "Comment", targetId: item._id, reason: appealReason.trim() });
      setAppealing(false);
      onToast("Appeal submitted.");
      onChanged();
    } catch (err) {
      setAppealError(err.message);
    } finally {
      setAppealSaving(false);
    }
  }

  if (item.isRemoved) {
    return (
      <article className="profile-report">
        <span className="status status-rejected">Removed by a moderator</span>
        <small>Comment on <button className="text-button" onClick={() => onDetail(item.post._id)}>{item.post.title}</button> · {ago(item.createdAt)}</small>
        <p>{item.body}</p>
        {appeal ? (
          <p className="fine">Appeal {appeal.status}{appeal.resolutionNote ? `: ${appeal.resolutionNote}` : ""}</p>
        ) : appealing ? (
          <form onSubmit={submitAppeal} className="profile-edit-form">
            <label htmlFor={`appeal-comment-${item._id}`}>Why should this be restored?</label>
            <textarea id={`appeal-comment-${item._id}`} required minLength={10} maxLength={1000} value={appealReason} onChange={(e) => setAppealReason(e.target.value)} />
            <div className="form-error" role="alert">{appealError}</div>
            <div className="post-actions">
              <button className="button green" disabled={appealSaving}>Submit appeal</button>
              <button type="button" className="button" onClick={() => setAppealing(false)}>Cancel</button>
            </div>
          </form>
        ) : (
          <button className="button" onClick={() => setAppealing(true)}>Appeal removal</button>
        )}
      </article>
    );
  }

  return (
    <article className="profile-report">
      <small>Comment on <button className="text-button" onClick={() => onDetail(item.post._id)}>{item.post.title}</button> · {ago(item.createdAt)}</small>
      <p>{item.body}</p>
    </article>
  );
}

export default function ProfilePage({ username, onSettings, onDetail, onToast, onHashtag }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Posts");
  const [sort, setSort] = useState("newest");
  const [limit, setLimit] = useState(5);
  const load = useCallback(async () => {
    try { setData(await api.get(`/profiles/${encodeURIComponent(username)}`)); setError(""); }
    catch (err) { setError(err.message); }
  }, [username]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  async function save(post, saved) {
    try { await api.put(`/profiles/me/saved/${post._id}`, { saved }); await load(); onToast(saved ? "Post saved privately." : "Post removed from saved."); }
    catch (err) { onToast(err.message); }
  }
  if (error) return <main className="review-page"><div className="panel"><p role="alert">{error}</p><button className="button" onClick={load}>Retry</button></div></main>;
  if (!data) return <main className="review-page">Loading profile…</main>;
  const { profile: p, posts, comments, saved, reports, appeals, own } = data;
  const appealsByTarget = Object.fromEntries((appeals || []).map((a) => [a.targetId, a]));
  const tabs = { Posts: posts, Comments: comments, ...(own ? { Saved: saved, "My reports": reports } : {}) };
  const items = [...(tabs[tab] || [])].sort((a,b) => sort === "top" ? (b.voteScore || 0) - (a.voteScore || 0) : new Date(b.createdAt) - new Date(a.createdAt));
  const topics = [...new Set(posts.map(x => x.topic))];
  return <main className="review-page profile-page">
    <section className="profile-hero panel">
      <div className="landscape"><span className="sun"/><span className="ridge ridge-one"/><span className="ridge ridge-two"/></div>
      <div className="profile-identity"><div className="avatar">{p.username[0].toUpperCase()}</div><div className="identity-copy"><h1>{p.displayName || p.username} {p.isPremium && <span className="premium-badge">♛ Premium</span>}</h1><p>@{p.username} · {p.bio || "A member of the Tokertik community."}</p><small>▢ Joined {new Date(p.createdAt).toLocaleDateString(undefined,{month:"long",year:"numeric"})} {topics[0] && ` · Most active in ${topics[0]}`}</small></div><div className="profile-buttons"><button className="button" onClick={async () => { const link = `${location.origin}/#profile/${encodeURIComponent(p.username)}`; const result = await shareLink(link, `${p.displayName || p.username} on Tokertik`); if (result === "copied") onToast("Profile link copied."); else if (result === "failed") onToast(`Copy this link: ${link}`); }}>↥ Share profile</button>{own && <button className="button dark" onClick={onSettings}>⚙ Edit profile</button>}</div></div>
      <div className="profile-stats">{[[data.score ?? "Private","Votes received on posts"],[posts.length,"Posts"],[comments.length,"Comments"],...(own ? [[saved.length,"Saved (only you)"]] : [])].map(([value,label])=><div key={label}><strong>{typeof value === "number" ? value.toLocaleString() : value}</strong><span>{label}</span></div>)}</div>
    </section>
    <div className="profile-columns"><section className="panel activity-panel"><div className="activity-toolbar"><div className="section-tabs">{Object.entries(tabs).map(([name,rows])=><button className={tab===name?"active":""} key={name} onClick={()=>{setTab(name);setLimit(5);}}>{name} <small>{rows.length}</small>{["Saved","My reports"].includes(name) && <AdminIcon name="lock"/>}</button>)}</div><label className="sort-label">Sort: <select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest</option><option value="top">Top</option></select></label></div>
      {!items.length && <div className="empty-state"><h3>No {tab.toLowerCase()} yet</h3><p>Your activity will appear here as you participate.</p></div>}
      {items.slice(0,limit).map(item => tab === "My reports" ? <article className="profile-report" key={item._id}><span className={`status status-${item.status}`}>{item.status}</span><h3>{item.targetId?.title || item.targetId?.body || item.targetId?.username || "Reported content"}</h3><p>{item.reason}</p><small>{ago(item.createdAt)}{item.resolutionNote && ` · Decision: ${item.resolutionNote}`}</small></article> : tab === "Comments" ? <ProfileCommentCard item={item} appeal={appealsByTarget[item._id]} onDetail={onDetail} onToast={onToast} onChanged={load} key={item._id} /> : <ProfilePostCard item={item} own={own} isSaved={saved.some(s=>s._id===item._id)} onDetail={onDetail} onSave={save} onChanged={load} onToast={onToast} onHashtag={onHashtag} appeal={appealsByTarget[item._id]} key={item._id} />)}
      {items.length>limit && <div className="load-center"><button className="button" onClick={()=>setLimit(limit+5)}>↻ Load more {tab.toLowerCase()}</button></div>}
    </section><aside className="profile-sidebar"><section className="panel"><h3><AdminIcon name="shield"/> Who can see what</h3><h4>Anyone</h4><p>◎ Username, bio, join date, and posts.</p><p>{p.showComments?"✓ Comment history is public.":"♧ Comment history is private."}</p><h4>Only you</h4><p>♧ Saved posts and your reports</p><p>✉ Email address and sign-in details</p>{own && <button className="button" onClick={onSettings}>⚙ Privacy settings</button>}</section>{own && <section className="panel"><h3><AdminIcon name="flag"/> Your reports</h3>{reports.slice(0,2).map(r=><div className="report-summary" key={r._id}><span className={`status status-${r.status}`}>{r.status}</span><p>{r.targetId?.title || r.targetId?.body || "Reported content"}</p><small>{r.reason}</small></div>)}{!reports.length && <p>You haven’t submitted any reports.</p>}<small>Decisions and reasons appear in My reports.</small></section>}<section className="panel"><h3># Topics you post in</h3><div className="topic-list">{topics.length ? topics.map(t=><span key={t}>{t}</span>) : <p>No topics yet.</p>}</div></section><section className="panel premium-panel"><h3><AdminIcon name="crown"/> {p.isPremium?"Premium member":"Your community, your feed"}</h3><p>{p.isPremium?"Your account has Premium status.":"Everyone sees the same community-ranked feed."}</p>{own && <button className="button" onClick={onSettings}>Account settings</button>}</section></aside></div>
  </main>;
}

