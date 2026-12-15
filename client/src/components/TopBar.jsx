import { useEffect, useState } from "react";
import Icon from "./Icon.jsx";
import AdminIcon from "./AdminIcon.jsx";
import { api } from "../api.js";

const INTERNAL_STAFF = ["product_management", "marketing_advertising", "trust_safety_moderation", "customer_support"];

export default function TopBar({ user, view, onView, query, onQueryChange, onShare, onAuth, onLogout, onInfo, onOpenPost }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user || INTERNAL_STAFF.includes(user.accountType)) return;
    api.get("/notifications").then((data) => { setNotifications(data.notifications); setUnreadCount(data.unreadCount); }).catch(() => {});
  }, [user?.id]);

  async function markAllRead() {
    try {
      await api.put("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {}
  }

  async function openNotification(n) {
    if (!n.read) {
      try {
        await api.put(`/notifications/${n._id}/read`);
        setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {}
    }
    if (n.postId) onOpenPost(n.postId);
  }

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
          <button className={view === "hashtags" ? "nav-active" : ""} onClick={() => onView("hashtags")}>Hashtags</button>
          <button onClick={() => onInfo("ranking")}>Ranking</button>
          <button onClick={() => onInfo("about")}>About</button>
          {(["admin", "moderator"].includes(user?.role) || ["trust_safety_moderation", "customer_support"].includes(user?.accountType)) && (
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
        {user && !INTERNAL_STAFF.includes(user?.accountType) && (
          <details className="account-menu notif-menu">
            <summary aria-label="Notifications" role="button">
              <AdminIcon name="bell"/>
              {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
            </summary>
            <div className="notif-panel">
              <div className="notif-head">
                <strong>Notifications</strong>
                {unreadCount > 0 && <button type="button" className="text-button" onClick={markAllRead}>Mark all read</button>}
              </div>
              {notifications.length ? notifications.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  className={`notif-row ${n.read ? "" : "unread"}`}
                  onClick={(e) => { openNotification(n); e.currentTarget.closest("details").open = false; }}
                >
                  {n.message}
                </button>
              )) : <p className="notif-empty">You're all caught up.</p>}
            </div>
          </details>
        )}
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

