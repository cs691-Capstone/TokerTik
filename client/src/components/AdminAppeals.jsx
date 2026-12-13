import { useEffect, useState } from "react";
import { api } from "../api.js";
import { ago } from "../format.js";
import AdminIcon from "./AdminIcon.jsx";

const titleOf = (a) => a.targetId?.title || a.targetId?.body || "Content no longer available";

export default function AdminAppeals({ onToast }) {
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState("Pending");
  const [selected, setSelected] = useState(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await api.get("/appeals/admin");
      setAppeals(data);
      setSelected((prev) => data.find((a) => a._id === prev?._id) || data.find((a) => a.status === "pending") || null);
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

  function select(appeal) {
    setSelected(appeal);
    setResolutionNote("");
    setError("");
  }

  async function decide(decision) {
    setSaving(true);
    setError("");
    try {
      await api.put(`/appeals/admin/${selected._id}/resolve`, { decision, resolutionNote: resolutionNote.trim() });
      setResolutionNote("");
      await load();
      onToast(decision === "approve" ? "Appeal approved — content restored." : "Appeal denied.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const visible = appeals.filter((a) => filter === "All" || (filter === "Pending" ? a.status === "pending" : a.status !== "pending"));

  return (
    <section className="admin-support" aria-label="Manage content appeals">
      <div className="admin-head">
        <div>
          <h1>Content appeals</h1>
          <p>Review appeals against removed posts and comments.</p>
        </div>
      </div>

      {loadError && <p className="form-error" role="alert">{loadError}</p>}
      {loading ? (
        <div className="panel">Loading appeals…</div>
      ) : (
        <div className="moderation-grid">
          <section className="panel queue-panel">
            <div className="queue-heading">
              <h2><AdminIcon name="flag" /> Appeals queue</h2>
              <div className="section-tabs">
                {["Pending", "Decided", "All"].map((t) => (
                  <button
                    className={filter === t ? "active" : ""}
                    key={t}
                    onClick={() => setFilter(t)}
                  >
                    {t} {t === "All" ? appeals.length : appeals.filter((a) => (t === "Pending" ? a.status === "pending" : a.status !== "pending")).length}
                  </button>
                ))}
              </div>
            </div>
            <div className="table-scroll">
              <table className="review-table">
                <thead>
                  <tr>
                    <th>Content</th>
                    <th>Requester</th>
                    <th>Status</th>
                    <th>Waiting</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((a) => (
                    <tr key={a._id} className={selected?._id === a._id ? "selected-row" : ""}>
                      <td>
                        <button className="report-title" onClick={() => select(a)}>{titleOf(a)}</button>
                        <small>{a.targetType}</small>
                      </td>
                      <td>{a.requester?.username || "Unknown"}</td>
                      <td><span className={`status status-${a.status === "approved" ? "active" : a.status === "denied" ? "rejected" : "pending"}`}>{a.status}</span></td>
                      <td>{ago(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!visible.length && <div className="empty-state">No {filter.toLowerCase()} appeals.</div>}
            <p className="fine queue-foot">{visible.length} appeals</p>
          </section>

          <section className="panel review-report">
            <h2>Review appeal <span className="review-status">{selected ? selected.status : ""}</span></h2>
            {selected ? (
              <>
                <blockquote>{titleOf(selected)}</blockquote>
                <dl>
                  <div><dt>Requested by</dt><dd>{selected.requester?.username || "Unknown"}</dd></div>
                  <div><dt>Content type</dt><dd>{selected.targetType}</dd></div>
                  <div><dt>Reason for appeal</dt><dd>{selected.reason}</dd></div>
                  <div><dt>Waiting</dt><dd>{ago(selected.createdAt)}</dd></div>
                </dl>
                {selected.status === "pending" ? (
                  <>
                    <label htmlFor="appeal-decision">Reason for decision</label>
                    <textarea id="appeal-decision" maxLength={1000} placeholder="Required. The requester will see this." value={resolutionNote} onChange={(e) => setResolutionNote(e.target.value)} />
                    {error && <div className="form-error" role="alert">{error}</div>}
                    <div className="decision-actions">
                      <button className="button green" disabled={saving || !resolutionNote.trim()} onClick={() => decide("approve")}>✓ Approve &amp; restore</button>
                      <button className="button danger" disabled={saving || !resolutionNote.trim()} onClick={() => decide("deny")}>× Deny appeal</button>
                    </div>
                  </>
                ) : (
                  <p className="fine">Decision: {selected.resolutionNote}</p>
                )}
              </>
            ) : (
              <div className="empty-state">Select an appeal to review.</div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
