import { COMMUNITIES, communityBySlug } from "../communities.js";

export default function LeftNav({ view, activeCommunity, onFeed, onBrowse, onCommunity, user }) {
  const joined = (user?.joinedCommunities || []).map(communityBySlug).filter(Boolean);
  return (
    <aside className="left-nav" aria-label="Feed navigation">
      <div className="left-nav-main">
        <button className={view === "feed" && !activeCommunity ? "active" : ""} onClick={onFeed}>
          <span aria-hidden="true">⌂</span>
          Home feed
        </button>
        <button className={view === "communities" ? "active" : ""} onClick={onBrowse}>
          <span aria-hidden="true">▦</span>
          Browse communities
        </button>
      </div>
      {joined.length > 0 && (
        <div className="left-nav-section">
          <p>Your communities</p>
          {joined.map((community) => (
            <button
              key={community.slug}
              className={activeCommunity === community.slug ? "active" : ""}
              onClick={() => onCommunity(community.slug)}
            >
              <span className="community-mini-icon" aria-hidden="true">{community.icon}</span>
              {community.name}
            </button>
          ))}
        </div>
      )}
      <div className="left-nav-section">
        <p>Popular communities</p>
        {COMMUNITIES.slice(0, 6).map((community) => (
          <button
            key={community.slug}
            className={activeCommunity === community.slug ? "active" : ""}
            onClick={() => onCommunity(community.slug)}
          >
            <span className="community-mini-icon" aria-hidden="true">{community.icon}</span>
            {community.name}
          </button>
        ))}
      </div>
      <button className="left-nav-all" onClick={onBrowse}>View all communities →</button>
    </aside>
  );
}
