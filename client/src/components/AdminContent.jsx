import { useEffect, useState } from "react";
import { api } from "../api.js";
import { ago } from "../format.js";

export default function AdminContent({ onToast }) {
  const [tab, setTab] = useState("Posts");
  const [search, setSearch] = useState("");
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  async function load(query = search) {
    setLoading(true);
    try {
      if (tab === "Posts") {
        const data = await api.get(`/posts/admin/all?search=${encodeURIComponent(query)}`);
        setPosts(data.posts);
      } else {
        const data = await api.get(`/posts/admin/comments?search=${encodeURIComponent(query)}`);
        setComments(data.comments);
      }
      setLoadError("");
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  async function togglePost(post) {
    const removed = !post.isRemoved;
    try {
      await api.put(`/posts/admin/${post._id}/remove`, { removed });
      setPosts((list) => list.map((p) => (p._id === post._id ? { ...p, isRemoved: removed } : p)));
      onToast(removed ? "Post removed." : "Post restored.");
    } catch (err) {
      onToast(err.message);
    }
  }

  async function toggleComment(comment) {
    const removed = !comment.isRemoved;
    try {
      await api.put(`/posts/admin/comments/${comment._id}/remove`, { removed });
      setComments((list) => list.map((c) => (c._id === comment._id ? { ...c, isRemoved: removed } : c)));
      onToast(removed ? "Comment removed." : "Comment restored.");
    } catch (err) {
      onToast(err.message);
    }
  }

  return (
    <section className="admin-ads" aria-label="Posts and comments">
      <div className="admin-head">
        <div>
          <h1>Posts and comments</h1>
          <p>Browse and moderate any content directly, not just items that have been reported.</p>
        </div>
      </div>

      <div className="section-tabs">
        {["Posts", "Comments"].map((name) => (
          <button key={name} className={tab === name ? "active" : ""} onClick={() => setTab(name)}>{name}</button>
        ))}
      </div>

      <form className="community-search" onSubmit={(e) => { e.preventDefault(); load(search); }}>
        <span className="sr-only">Search {tab.toLowerCase()}</span>
        <span aria-hidden="true">⌕</span>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${tab.toLowerCase()}`} />
      </form>

      <div className="admin-table-wrap card">
        {loading ? (
          <p className="loading">Loading {tab.toLowerCase()}…</p>
        ) : loadError ? (
          <p className="form-error">{loadError}</p>
        ) : tab === "Posts" ? (
          posts.length === 0 ? (
            <p className="loading">No posts found.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Post</th>
                  <th>Author</th>
                  <th>Status</th>
                  <th>Posted</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p._id}>
                    <td><strong>{p.title}</strong></td>
                    <td>{p.author?.username || "Unknown"}</td>
                    <td><span className={`status status-${p.isRemoved ? "rejected" : "active"}`}>{p.isRemoved ? "Removed" : "Visible"}</span></td>
                    <td>{ago(p.createdAt)}</td>
                    <td className="admin-row-actions">
                      <button className={p.isRemoved ? "button" : "button danger"} onClick={() => togglePost(p)}>
                        {p.isRemoved ? "Restore" : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : comments.length === 0 ? (
          <p className="loading">No comments found.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Comment</th>
                <th>Author</th>
                <th>On post</th>
                <th>Status</th>
                <th>Posted</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {comments.map((c) => (
                <tr key={c._id}>
                  <td>{c.body.length > 120 ? `${c.body.slice(0, 120)}…` : c.body}</td>
                  <td>{c.author?.username || "Unknown"}</td>
                  <td>{c.post?.title || "Deleted post"}</td>
                  <td><span className={`status status-${c.isRemoved ? "rejected" : "active"}`}>{c.isRemoved ? "Removed" : "Visible"}</span></td>
                  <td>{ago(c.createdAt)}</td>
                  <td className="admin-row-actions">
                    <button className={c.isRemoved ? "button" : "button danger"} onClick={() => toggleComment(c)}>
                      {c.isRemoved ? "Restore" : "Remove"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
