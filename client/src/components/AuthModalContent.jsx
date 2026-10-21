import { useState } from "react";

export default function AuthModalContent({ mode, onSubmit, onSwitch, onForgot }) {
  const signup = mode === "signup";
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(mode, Object.fromEntries(new FormData(form)));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 id="modal-title">{signup ? "Join the conversation" : "Welcome back"}</h2>
      <p>{signup ? "One community. The same feed for everyone." : "Log in to vote, comment, and share a post."}</p>
      <form onSubmit={handleSubmit}>
        {signup && (
          <>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              required
              minLength={3}
              maxLength={40}
              pattern="[a-zA-Z0-9_]+"
              autoComplete="username"
              placeholder="Choose a username"
            />
          </>
        )}
        <label htmlFor="email">{signup ? "Email" : "Email or username"}</label>
        <input
          id="email"
          name="email"
          type={signup ? "email" : "text"}
          required
          autoComplete={signup ? "email" : "username"}
          placeholder={signup ? "you@example.com" : "Email or username"}
        />
        <label htmlFor="password">Password</label>
        <div className="password-field">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            {...(signup ? { minLength: 8, maxLength: 128 } : {})}
            autoComplete={signup ? "new-password" : "current-password"}
            placeholder={signup ? "At least 8 characters" : "Password"}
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
        {!signup && (
          <p className="fine">
            <button type="button" className="switch-auth" onClick={onForgot}>Forgot password?</button>
          </p>
        )}
        <div className="form-error" role="alert">{error}</div>
        <button className="button green submit" disabled={submitting}>
          {signup ? "Create account" : "Log in"}
        </button>
      </form>
      <p className="fine">
        {signup ? "Already a member?" : "New here?"}{" "}
        <button className="switch-auth" onClick={() => onSwitch(signup ? "login" : "signup")}>
          {signup ? "Log in" : "Create an account"}
        </button>
      </p>
    </>
  );
}
