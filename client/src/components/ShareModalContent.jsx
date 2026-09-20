import { useState } from "react";

export default function ShareModalContent({ onSubmit }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 id="modal-title">Share something worth a read.</h2>
      <p>A good link, a thoughtful question, or a conversation starter.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required minLength={5} maxLength={180} placeholder="What would you like to share?" />
        <label htmlFor="url">
          Link <span className="fine">(optional)</span>
        </label>
        <input id="url" name="url" type="url" placeholder="https://" />
        <label htmlFor="body">
          Your thoughts <span className="fine">(optional)</span>
        </label>
        <textarea id="body" name="body" maxLength={5000} placeholder="Add a little context…" />
        <p className="fine">Please be civil, avoid spam, and link to original sources.</p>
        <div className="form-error" role="alert">{error}</div>
        <button className="button green submit" disabled={submitting}>Publish post</button>
      </form>
    </>
  );
}
