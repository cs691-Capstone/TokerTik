import Icon from "./Icon.jsx";
import AdminIcon from "./AdminIcon.jsx";

const INTERNAL_STAFF = ["product_management", "marketing_advertising", "trust_safety_moderation", "customer_support"];

export default function TopBar({ user, view, onView, query, onQueryChange, onShare, onAuth, onLogout, onInfo }) {
  return (
    <header className={`topbar ${view === "admin" ? "admin-topbar" : ["settings", "profile"].includes(view) ? "settings-topbar" : ""}`}>
      <div className="nav-wrap">
        <a className="brand" href="/" aria-label="Tokertik home">
          <span className="brand-mark" />
          tokertik
        </a>
        {view === "admin" && <span className="admin-badge">ADMIN</span>}
        <nav aria-label="Main navigation">
          <button className={view === "feed" ? "nav-active" : ""} onClick={() => onView("feed")}>Feed</button>
          <button className={view === "people" ? "nav-active" : ""} onClick={() => onView("people")}>People</button>
          <button onClick={() => onInfo("ranking")}>Ranking</button>
          <button onClick={() => onInfo("about")}>About</button>
          {(["admin", "moderator"].includes(user?.role) || user?.accountType === "trust_safety_moderation") && (
            <button className={view === "admin" ? "nav-active" : ""} onClick={() => onView("admin")}>Admin</button>
          )}
        </nav>
        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <Icon name="search" />
          <input
            id="search"
            type="search"
            aria-label={view === "admin" ? "Search reports" : "Search posts"}
            placeholder={view === "admin" ? "Search reports, content, or report IDs" : "Search posts"}
            autoComplete="off"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </form>
        <button className="button share" onClick={onShare}>
          <Icon name="edit" />
          Share a post
        </button>
        {user && !INTERNAL_STAFF.includes(user?.accountType) && <button className="button notification-preview" aria-label="Notifications" title="Notification preview" onClick={() => onView("settings")}><AdminIcon name="bell"/></button>}
        <div className="account">
          {user ? (
            <>
              <details className="account-menu"><summary aria-label="Account menu" role="button"><span className="avatar-small">{user.username[0].toUpperCase()}</span> <span>{user.username}{view === "admin" && <small className="account-role">{user.role}</small>}</span> ⌄</summary><div>{!INTERNAL_STAFF.includes(user?.accountType) && (<><button onClick={(e)=>{onView("profile");e.currentTarget.closest("details").open=false;}}>My profile</button><button onClick={(e)=>{onView("settings");e.currentTarget.closest("details").open=false;}}>Settings</button></>)}{user?.accountType === "advertiser" && <button onClick={(e)=>{onView("my-ads");e.currentTarget.closest("details").open=false;}}>My ads</button>}<button onClick={onLogout}>Log out</button></div></details>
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

