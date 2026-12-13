import { useEffect, useState } from "react";
import { api } from "../api.js";
import { ago } from "../format.js";

const CATEGORY_LABEL = { bug: "Bug", idea: "Idea", other: "Other" };

export default function AdminFeedback({ onToast }) {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api.get("/feedback/admin")
      .then(setFeedback)
      .catch((err) => {
        setLoadError(err.message);
        onToast(err.message);
      })
      .finally(() => setLoading(false));
  }, [onToast]);

  return (
    <section className="admin-support" aria-label="User feedback">
      <div className="admin-head">
        <div>
          <h1>Feedback</h1>
          <p>What users have told us, submitted from Settings → Feedback.</p>
        </div>
      </div>

      <div className="admin-table-wrap card">
        {loading ? (
          <p className="loading">Loading feedback…</p>
        ) : loadError ? (
          <p className="form-error">{loadError}</p>
        ) : feedback.length === 0 ? (
          <p className="loading">No feedback yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>From</th>
                <th>Message</th>
                <th>Sent</th>
              </tr>
            </thead>
            <tbody>
              {feedback.map((f) => (
                <tr key={f._id}>
                  <td><span className="topic-pill">{CATEGORY_LABEL[f.category] || f.category}</span></td>
                  <td>{f.submittedBy?.username || "Unknown"}</td>
                  <td>{f.message}</td>
                  <td>{ago(f.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
