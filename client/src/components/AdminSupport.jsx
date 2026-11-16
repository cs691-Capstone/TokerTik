import { useEffect, useState } from "react";
import { api } from "../api.js";
import { ago } from "../format.js";

export default function AdminSupport({ onToast }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  async function load() {
    try {
      setRequests(await api.get("/support/admin"));
      setLoadError("");
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function respond(request) {
    const response = window.prompt("Response to send to the requester:");
    if (response === null) return;
    if (!response.trim()) return onToast("A response is required.");
    try {
      await api.put(`/support/admin/${request._id}/resolve`, { response: response.trim() });
      await load();
      onToast("Response sent.");
    } catch (err) {
      onToast(err.message);
    }
  }

  return (
    <section className="admin-support" aria-label="Manage support tickets">
      <div className="admin-head">
        <div>
          <h1>Support tickets</h1>
          <p>Respond to requests submitted from Settings → Help and support.</p>
        </div>
      </div>

      <div className="admin-table-wrap card">
        {loading ? (
          <p className="loading">Loading support tickets…</p>
        ) : loadError ? (
          <p className="form-error">{loadError}</p>
        ) : requests.length === 0 ? (
          <p className="loading">No support tickets yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Requester</th>
                <th>Status</th>
                <th>Waiting</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r._id}>
                  <td>
                    <strong>{r.subject}</strong>
                    <div className="fine">{r.message}</div>
                  </td>
                  <td>{r.requester?.username || "—"}</td>
                  <td><span className={`status status-${r.status}`}>{r.status}</span></td>
                  <td>{ago(r.createdAt)}</td>
                  <td className="admin-row-actions">
                    {r.status === "open" ? (
                      <button className="button" onClick={() => respond(r)}>Respond</button>
                    ) : (
                      <span className="fine">{r.response}</span>
                    )}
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
