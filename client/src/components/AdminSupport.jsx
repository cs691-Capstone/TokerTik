import { useEffect, useState } from "react";
import { api } from "../api.js";
import { ago } from "../format.js";
import AdminIcon from "./AdminIcon.jsx";

export default function AdminSupport({ onToast }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState("Open");
  const [selected, setSelected] = useState(null);
  const [responseText, setResponseText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await api.get("/support/admin");
      setRequests(data);
      setSelected((prev) => data.find((r) => r._id === prev?._id) || data.find((r) => r.status === "open") || null);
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

  function select(request) {
    setSelected(request);
    setResponseText("");
    setError("");
  }

  async function respond() {
    setSaving(true);
    setError("");
    try {
      await api.put(`/support/admin/${selected._id}/respond`, { response: responseText.trim() });
      setResponseText("");
      await load();
      onToast("Response sent.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function resolveTicket() {
    setSaving(true);
    setError("");
    try {
      await api.put(`/support/admin/${selected._id}/resolve`);
      await load();
      onToast("Ticket marked resolved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const visible = requests.filter((r) => filter === "All" || (filter === "Open" ? r.status === "open" : r.status === "resolved"));

  return (
    <section className="admin-support" aria-label="Manage support tickets">
      <div className="admin-head">
        <div>
          <h1>Support tickets</h1>
          <p>Respond to requests submitted from Settings → Help and support.</p>
        </div>
      </div>

      {loadError && <p className="form-error" role="alert">{loadError}</p>}
      {loading ? (
        <div className="panel">Loading support tickets…</div>
      ) : (
        <div className="moderation-grid">
          <section className="panel queue-panel">
            <div className="queue-heading">
              <h2><AdminIcon name="help" /> Support queue</h2>
              <div className="section-tabs">
                {["Open", "Resolved", "All"].map((t) => (
                  <button
                    className={filter === t ? "active" : ""}
                    key={t}
                    onClick={() => setFilter(t)}
                  >
                    {t} {t === "All" ? requests.length : requests.filter((r) => (t === "Open" ? r.status === "open" : r.status === "resolved")).length}
                  </button>
                ))}
              </div>
            </div>
            <div className="table-scroll">
              <table className="review-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Requester</th>
                    <th>Status</th>
                    <th>Waiting</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r._id} className={selected?._id === r._id ? "selected-row" : ""}>
                      <td>
                        <button className="report-title" onClick={() => select(r)}>{r.subject}</button>
                        <small>{r.message}</small>
                      </td>
                      <td>{r.requester?.username || "Unknown"}</td>
                      <td><span className={`status status-${r.status}`}>{r.status}</span></td>
                      <td>{ago(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!visible.length && <div className="empty-state">No {filter.toLowerCase()} tickets.</div>}
            <p className="fine queue-foot">{visible.length} tickets</p>
          </section>

          <section className="panel review-report">
            <h2>Review ticket <span className="review-status">{selected ? selected.status : ""}</span></h2>
            {selected ? (
              <>
                <blockquote>{selected.subject}</blockquote>
                <dl>
                  <div><dt>From</dt><dd>{selected.requester?.username || "Unknown"}</dd></div>
                  <div><dt>Message</dt><dd>{selected.message}</dd></div>
                  <div><dt>Waiting</dt><dd>{ago(selected.createdAt)}</dd></div>
                </dl>
                {selected.response && (
                  <div className="privacy-note">
                    <strong>Current response</strong>
                    <p>{selected.response}</p>
                  </div>
                )}
                <label htmlFor="support-response">Response</label>
                <textarea
                  id="support-response"
                  maxLength={2000}
                  placeholder="Required. The requester will see this."
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                />
                {error && <div className="form-error" role="alert">{error}</div>}
                <div className="decision-actions">
                  <button className="button" disabled={saving || !responseText.trim()} onClick={respond}>Send response</button>
                  <button className="button green" disabled={saving || !selected.response} onClick={resolveTicket}>Mark resolved</button>
                </div>
                <p className="fine">Sending a response keeps the ticket open; mark resolved to close it.</p>
              </>
            ) : (
              <div className="empty-state">Select a ticket to review.</div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
