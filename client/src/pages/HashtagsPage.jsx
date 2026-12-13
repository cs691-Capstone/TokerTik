import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function HashtagsPage({ onSelect }) {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/posts/hashtags")
      .then((data) => {
        setTags(data);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="communities-page" aria-labelledby="hashtags-title">
      <div className="communities-heading">
        <div>
          <span className="eyebrow">DISCOVER</span>
          <h1 id="hashtags-title">Hashtags</h1>
          <p>The most-used hashtags across Tokertik right now.</p>
        </div>
      </div>

      {loading ? (
        <p className="loading">Loading hashtags…</p>
      ) : error ? (
        <p className="form-error" role="alert">{error}</p>
      ) : tags.length ? (
        <div className="topic-list">
          {tags.map((t) => (
            <button type="button" className="topic-pill" key={t.tag} onClick={() => onSelect(t.tag)}>
              #{t.tag} <small>{t.count}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="community-empty">
          <h2>No hashtags yet</h2>
          <p>Add a #hashtag to a post to see it appear here.</p>
        </div>
      )}
    </section>
  );
}
