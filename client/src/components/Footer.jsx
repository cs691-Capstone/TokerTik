export default function Footer({ onInfo }) {
  return (
    <footer>
      <div className="footer-inner">
        <a className="brand" href="/">
          <span className="brand-mark" />
          tokertik
        </a>
        <nav aria-label="Footer">
          <button onClick={() => onInfo("privacy")}>Privacy</button>
          <button onClick={() => onInfo("terms")}>Terms</button>
          <button onClick={() => onInfo("moderation")}>Moderation log</button>
          <button onClick={() => onInfo("advertise")}>Advertise</button>
          <button onClick={() => onInfo("help")}>Help</button>
        </nav>
      </div>
    </footer>
  );
}
