export default function Footer({ onInfo, onView }) {
  return (
    <footer>
      <div className="footer-inner">
        <a className="brand" href="/">
          <span className="brand-mark" />
          tokertik
        </a>
        <nav aria-label="Footer">
          <button onClick={() => onView("privacy")}>Privacy</button>
          <button onClick={() => onView("terms")}>Terms</button>
          <button onClick={() => onView("cookies")}>Cookies</button>
          <button onClick={() => onInfo("moderation")}>Moderation log</button>
          <button onClick={() => onInfo("advertise")}>Advertise</button>
          <button onClick={() => onView("help-center")}>Help</button>
        </nav>
      </div>
    </footer>
  );
}
