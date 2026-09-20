import { useState } from "react";

export default function ReportModalContent({ onSubmit }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(new FormData(form).get("reason"));
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 id="modal-title">Report this post</h2>
      <p>Tell us which community rule this post may break. Reports are saved for review.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="reason">Reason</label>
        <textarea id="reason" name="reason" required minLength={3} maxLength={500} placeholder="Describe the issue…" />
        <div className="form-error" role="alert">{error}</div>
        <button className="button green submit" disabled={submitting}>Submit report</button>
      </form>
    </>
  );
}
