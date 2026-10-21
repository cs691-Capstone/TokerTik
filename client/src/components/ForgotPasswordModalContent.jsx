import { useState } from "react";

export default function ForgotPasswordModalContent({ onSubmit, onBack }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(new FormData(form).get("email"));
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 id="modal-title">Reset your password</h2>
      {sent ? (
        <p>If that email is registered, a reset link has been sent. Check your inbox for a message from TokerTik.</p>
      ) : (
        <>
          <p>Enter your account email and we'll send you a link to reset your password.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="forgot-email">Email</label>
            <input id="forgot-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
            <div className="form-error" role="alert">{error}</div>
            <button className="button green submit" disabled={submitting}>Send reset link</button>
          </form>
        </>
      )}
      <p className="fine">
        <button className="switch-auth" onClick={onBack}>Back to log in</button>
      </p>
    </>
  );
}
