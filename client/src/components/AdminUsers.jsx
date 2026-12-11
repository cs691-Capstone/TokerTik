import { useEffect, useState } from "react";
import { api } from "../api.js";

const ROLES = ["user", "moderator", "admin"];
const ACCOUNT_TYPES = ["subscribed_user", "advertiser", "product_management", "marketing_advertising", "trust_safety_moderation", "customer_support"];

export default function AdminUsers({ onToast }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  async function load(query = search) {
    setLoading(true);
    try {
      setUsers(await api.get(`/profiles/admin/users?search=${encodeURIComponent(query)}`));
      setLoadError("");
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateField(username, field, value) {
    const prev = users;
    setUsers((list) => list.map((u) => (u.username === username ? { ...u, [field]: value } : u)));
    try {
      await api.put(`/profiles/admin/users/${username}`, { [field]: value });
      onToast(`${username}'s ${field === "role" ? "role" : "account type"} updated.`);
    } catch (err) {
      setUsers(prev);
      onToast(err.message);
    }
  }

  async function applySuspend(username, suspended, suspendedReason) {
    const prev = users;
    setUsers((list) => list.map((u) => (u.username === username ? { ...u, suspended } : u)));
    try {
      await api.put(`/profiles/admin/users/${username}`, { suspended, suspendedReason });
      onToast(suspended ? `${username} has been suspended.` : `${username}'s access has been restored.`);
    } catch (err) {
      setUsers(prev);
      onToast(err.message);
    }
  }

  function toggleSuspend(u) {
    if (u.suspended) {
      if (!window.confirm(`Restore ${u.username}'s access?`)) return;
      return applySuspend(u.username, false, "");
    }
    const reason = window.prompt("Reason for suspension (the user will see this):");
    if (reason === null) return;
    if (!reason.trim()) return onToast("A reason is required to suspend an account.");
    applySuspend(u.username, true, reason.trim());
  }

  return (
    <section className="admin-users" aria-label="Manage users">
      <div className="admin-head">
        <div>
          <h1>Manage users</h1>
          <p>Assign moderation roles and business account types.</p>
        </div>
      </div>

      <form className="community-search" onSubmit={(e) => { e.preventDefault(); load(search); }}>
        <span className="sr-only">Search users by username</span>
        <span aria-hidden="true">⌕</span>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by username" />
      </form>

      <div className="admin-table-wrap card">
        {loading ? (
          <p className="loading">Loading users…</p>
        ) : loadError ? (
          <p className="form-error">{loadError}</p>
        ) : users.length === 0 ? (
          <p className="loading">No users found.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Account type</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.username}>
                  <td><strong>{u.username}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <select value={u.role} onChange={(e) => updateField(u.username, "role", e.target.value)}>
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td>
                    <select value={u.accountType} onChange={(e) => updateField(u.username, "accountType", e.target.value)}>
                      {ACCOUNT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </td>
                  <td><span className={`status status-${u.suspended ? "rejected" : "active"}`}>{u.suspended ? "Suspended" : "Active"}</span></td>
                  <td className="admin-row-actions">
                    <button className={u.suspended ? "button" : "button danger"} onClick={() => toggleSuspend(u)}>
                      {u.suspended ? "Unsuspend" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
