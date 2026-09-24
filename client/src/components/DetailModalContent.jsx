import { useEffect, useState } from "react";
import { api, assetUrl } from "../api.js";
import { ago } from "../format.js";

export default function DetailModalContent({ postId, user, onRequireLogin, onCommentPosted }) {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [{ post: p }, comments] = await Promise.all([
        api.get(`/posts/${postId}`),
        api.get(`/posts/${postId}/comments`),
      ]);
      setPost(p);
      setComments(comments);
      history.replaceState(null, "", `#post-${postId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  async function handleComment(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setCommentError("");
    try {
      await api.post(`/posts/${postId}/comments`, { body: new FormData(form).get("body") });
      form.reset();
      await load();
      onCommentPosted?.();
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading…</p>;
  if (error || !post) return <p>{error || "Post not found."}</p>;

  return (
    <>
      <h2 id="modal-title">{post.title}</h2>
      <p className="fine">
        by {post.author?.username} · {ago(post.createdAt)}
      </p>
      {post.body && <p className="detail-body">{post.body}</p>}
      {post.imageUrl && <img className="detail-image" src={assetUrl(post.imageUrl)} alt="" />}
      {post.url && (
        <p>
          <a className="external" href={post.url} target="_blank" rel="noopener noreferrer">
            Read the original at {post.domain} ↗
          </a>
        </p>
      )}
      <h3>Conversation</h3>
      <div>
        {comments.length ? (
          comments.map((c) => (
            <div className="comment" key={c._id}>
              <strong>{c.author?.username}</strong> <span className="comment-meta">{ago(c.createdAt)}</span>
              <p>{c.body}</p>
            </div>
          ))
        ) : (
          <p>No comments here yet. Start the conversation.</p>
        )}
      </div>
      {user ? (
        <form onSubmit={handleComment}>
          <label htmlFor="comment">Your comment</label>
          <textarea id="comment" name="body" required maxLength={2000} placeholder="Add to the conversation…" />
          <div className="form-error" role="alert">{commentError}</div>
          <button className="button green submit" disabled={submitting}>Post comment</button>
        </form>
      ) : (
        <button className="button green" onClick={onRequireLogin}>Log in to comment</button>
      )}
    </>
  );
}
