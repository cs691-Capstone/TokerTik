import { Fragment } from "react";
import Icon from "./Icon.jsx";
import PostItem from "./PostItem.jsx";
import SponsoredPost from "./SponsoredPost.jsx";

const TABS = [
  { value: "trending", label: "Trending", icon: "trending" },
  { value: "latest", label: "Latest", icon: "clock" },
  { value: "week", label: "Top this week", icon: "award" },
];

export default function Feed({
  sort,
  onChangeSort,
  query,
  total,
  posts,
  feedAd,
  hasMore,
  loading,
  error,
  usingExamples,
  onRetry,
  onClearSearch,
  onShare,
  onOpenDetail,
  onVote,
  onReport,
  onSharePost,
  onHashtag,
  onLoadMore,
}) {
  function onTabKeyDown(e) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const index = TABS.findIndex((t) => t.value === sort);
    let next;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else next = (index + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    onChangeSort(TABS[next].value);
    e.currentTarget.parentElement.querySelectorAll("button")[next]?.focus();
  }

  return (
    <section className="feed" aria-label="Community feed">
      <div className="feed-toolbar">
        <div className="tabs" role="tablist" aria-label="Sort posts">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={sort === tab.value}
              className={sort === tab.value ? "active" : ""}
              onClick={() => onChangeSort(tab.value)}
              onKeyDown={onTabKeyDown}
            >
              <Icon name={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>
        <span className="nonpersonal">
          <Icon name="eye" />
          Not personalized
        </span>
      </div>

      <div id="search-status" aria-live="polite">
        {query ? `${total} result${total === 1 ? "" : "s"} for "${query}"` : ""}
      </div>

      {usingExamples && (
        <div className="example-notice" role="alert">
          <strong>Prototype preview</strong>
          <span>Showing example community posts because the live feed could not load: {error}</span>
          <button className="button" onClick={onRetry}>Try again</button>
        </div>
      )}

      <div id="posts" aria-live="polite">
        {loading ? (
          <div className="loading">Loading the community feed…</div>
        ) : error && !usingExamples ? (
          <div className="empty">
            <h2>Couldn't load the feed</h2>
            <p>{error}</p>
            <button className="button" onClick={onRetry}>Try again</button>
          </div>
        ) : posts.length ? (
          posts.map((post, i) => (
            <Fragment key={post._id}>
              <PostItem
                post={post}
                index={i}
                onOpenDetail={onOpenDetail}
                onVote={onVote}
                onReport={onReport}
                onSharePost={onSharePost}
                onHashtag={onHashtag}
              />
              {feedAd && i === Math.min(2, posts.length - 1) && <SponsoredPost ad={feedAd} />}
            </Fragment>
          ))
        ) : (
          <div className="empty">
            <h2>{query ? "No posts found" : "The feed is quiet"}</h2>
            <p>{query ? "Try a different word or clear your search." : "Be the first to share something with the community."}</p>
            {query ? (
              <button className="button" onClick={onClearSearch}>Clear search</button>
            ) : (
              <button className="button green" onClick={onShare}>Share a post</button>
            )}
          </div>
        )}
      </div>

      <div className="more-wrap">
        {hasMore && (
          <button className="button more" onClick={onLoadMore}>Show more posts</button>
        )}
      </div>
    </section>
  );
}
