import Icon from "./Icon.jsx";
import { ago } from "../format.js";

export default function PostItem({ post, index, onOpenDetail, onVote, onReport, onCopyLink }) {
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
        {post.body && <p className="post-body">{post.body}</p>}
        <div className="post-actions">
          <button onClick={() => onOpenDetail(post._id)}>
            <Icon name="chat" />
            {post.commentCount} comments
          </button>
          <button onClick={() => onCopyLink(post._id)}>
            <Icon name="link" />
            Copy link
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
