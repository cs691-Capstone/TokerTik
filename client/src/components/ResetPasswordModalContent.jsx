import { useState } from "react";

export default function ResetPasswordModalContent({ onSubmit }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = form.get("password");
    const confirm = form.get("confirm");
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(password);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 id="modal-title">Set a new password</h2>
      {done ? (
        <p>Your password has been updated. Log in with your new password.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label htmlFor="reset-password">New password</label>
          <div className="password-field">
            <input
              id="reset-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={10}
              maxLength={72}
              autoComplete="new-password"
              placeholder="At least 10 characters"
            />
            <button
              type="button"
              className="password-toggle"
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <label htmlFor="reset-confirm">Confirm new password</label>
          <input
            id="reset-confirm"
            name="confirm"
            type={showPassword ? "text" : "password"}
            required
            minLength={10}
            maxLength={72}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
          />
          <div className="form-error" role="alert">{error}</div>
          <button className="button green submit" disabled={submitting}>Update password</button>
        </form>
      )}
    </>
  );
}
