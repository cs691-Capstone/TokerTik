import Icon from "./Icon.jsx";
import { ago } from "../format.js";
import { assetUrl } from "../api.js";
import { renderHashtags } from "../hashtags.jsx";

export default function PostItem({ post, index, onOpenDetail, onVote, onReport, onSharePost, onHashtag }) {
  const isDiscussion = post.domain === "Discussion";

  return (
    <article className="post">
      <div className="rank">{index + 1}</div>
      <div className="post-main">
        <div className="post-meta">
          <span className={`tag${isDiscussion ? " discussion" : ""}`}>
            {isDiscussion ? <span className="quote">&#10077;</span> : <Icon name="globe" />}
            {post.domain}
          </span>
          <span>
            by <span className="author">{post.author?.username}</span>, {ago(post.createdAt)}
          </span>
        </div>
        <h2 className="post-title">
          <button onClick={() => onOpenDetail(post._id)}>
            {post.title}
            {!isDiscussion && <Icon name="arrow" />}
          </button>
        </h2>
        {post.body && <p className="post-body">{renderHashtags(post.body, onHashtag)}</p>}
        {post.imageUrl && post.mediaType === "video" && (
          <video className="post-image" src={assetUrl(post.imageUrl)} controls preload="metadata" />
        )}
        {post.imageUrl && post.mediaType !== "video" && (
          <button className="post-image-link" onClick={() => onOpenDetail(post._id)} aria-label={`Open image post: ${post.title}`}>
            <img className="post-image" src={assetUrl(post.imageUrl)} alt="" loading="lazy" />
          </button>
        )}
        <div className="post-actions">
          <button onClick={() => onOpenDetail(post._id)}>
            <Icon name="chat" />
            {post.commentCount} comments
          </button>
          <button onClick={() => onSharePost(post._id, post.title)}>
            <Icon name="link" />
            Share
          </button>
          <button onClick={() => onReport(post._id)}>
            <Icon name="flag" />
            Report
          </button>
        </div>
      </div>
      <div className="vote">
        <button
          className={post.myVote === 1 ? "selected" : ""}
          aria-label={`Upvote: ${post.title}`}
          aria-pressed={post.myVote === 1}
          onClick={() => onVote(post._id, 1)}
        >
          <Icon name="up" />
        </button>
        <strong>{post.voteScore}</strong>
        <button
          className={post.myVote === -1 ? "selected" : ""}
          aria-label={`Downvote: ${post.title}`}
          aria-pressed={post.myVote === -1}
          onClick={() => onVote(post._id, -1)}
        >
          <Icon name="down" />
        </button>
      </div>
    </article>
  );
}
