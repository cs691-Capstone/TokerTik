export default function Intro({ user, onShare, onSignup }) {
  return (
    <section className="intro">
      <div className="intro-inner">
        <div>
          <h1>One feed, the same for everyone.</h1>
          <p>Posts are ranked by community votes and time. Nothing about you is used.</p>
        </div>
        <button className="button green" onClick={user ? onShare : onSignup}>
          {user ? "Share your first thought" : "Create an account"}
        </button>
      </div>
    </section>
  );
}
