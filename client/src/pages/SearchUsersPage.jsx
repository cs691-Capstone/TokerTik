import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function SearchUsersPage({ onSelect }) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 180);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!debounced) {
      setResults([]);
      return;
    }
    let active = true;
    setLoading(true);
    api
      .get(`/profiles/search?q=${encodeURIComponent(debounced)}`)
      .then((data) => active && setResults(data))
      .catch(() => active && setResults([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [debounced]);

  return (
    <section className="communities-page" aria-labelledby="people-title">
      <div className="communities-heading">
        <div>
          <span className="eyebrow">DISCOVER</span>
          <h1 id="people-title">Search users</h1>
          <p>Find other members by username or display name.</p>
        </div>
        <div className="communities-controls">
          <label className="community-search">
            <span className="sr-only">Search users</span>
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by username" autoFocus />
          </label>
        </div>
      </div>

      {!debounced ? (
        <div className="community-empty">
          <h2>Start typing to search</h2>
          <p>Enter a username or display name to find other members.</p>
        </div>
      ) : loading ? (
        <div className="community-empty">
          <p>Searching…</p>
        </div>
      ) : results.length ? (
        <div className="community-grid">
          {results.map((person) => (
            <article className="community-card" key={person.username}>
              <div className="community-icon" aria-hidden="true">{person.username[0].toUpperCase()}</div>
              <div className="community-card-copy">
                <h2>{person.displayName || person.username}</h2>
                <p>@{person.username}{person.isPremium ? " · Premium" : ""}</p>
                <button onClick={() => onSelect(person.username)}>View profile <span aria-hidden="true">→</span></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="community-empty">
          <h2>No users found</h2>
          <p>Try a different username or display name.</p>
        </div>
      )}
    </section>
  );
}
