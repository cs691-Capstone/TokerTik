import Icon from "./Icon.jsx";

export default function TopBar({ user, query, onQueryChange, onShare, onAuth, onLogout, onInfo }) {
  return (
    <header className="topbar">
      <div className="nav-wrap">
        <a className="brand" href="/" aria-label="Tokertik home">
          <span className="brand-mark" />
          tokertik
        </a>
        <nav aria-label="Main navigation">
          <a className="nav-active" href="/">Feed</a>
          <button onClick={() => onInfo("ranking")}>Ranking</button>
          <button onClick={() => onInfo("about")}>About</button>
        </nav>
        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <Icon name="search" />
          <input
            id="search"
            type="search"
            aria-label="Search posts"
            placeholder="Search posts"
            autoComplete="off"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </form>
        <button className="button share" onClick={onShare}>
          <Icon name="edit" />
          Share a post
        </button>
        <div className="account">
          {user ? (
            <>
              <span className="user-name" title={user.username}>@{user.username}</span>
              <button className="button" onClick={onLogout}>Log out</button>
            </>
          ) : (
            <>
              <button className="button" onClick={() => onAuth("login")}>Log in</button>
              <button className="button gold" onClick={() => onAuth("signup")}>Sign up</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
