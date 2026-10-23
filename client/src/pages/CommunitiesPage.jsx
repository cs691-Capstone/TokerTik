import { useMemo, useState } from "react";
import { COMMUNITIES } from "../communities.js";

export default function CommunitiesPage({ onSelect, user }) {
  const canSearch = user?.accountType !== "advertiser";
  const [search, setSearch] = useState("");
  const visible = useMemo(() => {
    if (!canSearch) return COMMUNITIES;
    const needle = search.trim().toLowerCase();
    if (!needle) return COMMUNITIES;
    return COMMUNITIES.filter((community) =>
      `${community.name} ${community.description}`.toLowerCase().includes(needle)
    );
  }, [search, canSearch]);

  return (
    <section className="communities-page" aria-labelledby="communities-title">
      <div className="communities-heading">
        <div>
          <span className="eyebrow">DISCOVER</span>
          <h1 id="communities-title">Browse communities</h1>
          <p>Find a conversation that interests you. Every community uses the same transparent, vote-based ranking.</p>
        </div>
        {canSearch && (
          <label className="community-search">
            <span className="sr-only">Search communities</span>
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search communities" />
          </label>
        )}
      </div>

      {visible.length ? (
        <div className="community-grid">
          {visible.map((community) => (
            <article className="community-card" key={community.slug}>
              <div className={`community-icon community-${community.slug}`} aria-hidden="true">{community.icon}</div>
              <div className="community-card-copy">
                <h2>{community.name}</h2>
                <p>{community.description}</p>
                <button onClick={() => onSelect(community.slug)}>Explore community <span aria-hidden="true">→</span></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="community-empty">
          <h2>No communities found</h2>
          <p>Try a broader search.</p>
          <button className="button" onClick={() => setSearch("")}>Clear search</button>
        </div>
      )}
    </section>
  );
}
