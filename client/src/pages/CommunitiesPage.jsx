import { useEffect, useMemo, useState } from "react";
import { COMMUNITIES } from "../communities.js";
import { api } from "../api.js";

export default function CommunitiesPage({ onSelect, user, onJoin }) {
  const canSearch = user?.accountType !== "advertiser";
  const canJoin = user && ["subscribed_user", "advertiser"].includes(user.accountType);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("alpha");
  const [counts, setCounts] = useState({});

  useEffect(() => {
    api.get("/posts/community-counts").then(setCounts).catch(() => {});
  }, []);

  const visible = useMemo(() => {
    let list = COMMUNITIES;
    if (canSearch) {
      const needle = search.trim().toLowerCase();
      if (needle) {
        list = COMMUNITIES.filter((community) =>
          `${community.name} ${community.description}`.toLowerCase().includes(needle)
        );
      }
    }
    list = [...list];
    if (sort === "active") list.sort((a, b) => (counts[b.slug] || 0) - (counts[a.slug] || 0));
    else list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [search, canSearch, sort, counts]);

  return (
    <section className="communities-page" aria-labelledby="communities-title">
      <div className="communities-heading">
        <div>
          <span className="eyebrow">DISCOVER</span>
          <h1 id="communities-title">Browse communities</h1>
          <p>Find a conversation that interests you. Every community uses the same transparent, vote-based ranking.</p>
        </div>
        <div className="communities-controls">
          <label className="sr-only" htmlFor="community-sort">Sort communities</label>
          <select id="community-sort" className="community-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="alpha">A–Z</option>
            <option value="active">Most active</option>
          </select>
          {canSearch && (
            <label className="community-search">
              <span className="sr-only">Search communities</span>
              <span aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search communities" />
            </label>
          )}
        </div>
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
                {canJoin && (
                  <button
                    type="button"
                    className="button"
                    onClick={() => onJoin(community.slug, !(user.joinedCommunities || []).includes(community.slug))}
                  >
                    {(user.joinedCommunities || []).includes(community.slug) ? "Leave" : "Join"}
                  </button>
                )}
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
