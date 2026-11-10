const INFO = {
  ranking: {
    title: "A feed you can understand.",
    body: (
      <>
        <p>Everyone sees the same order. Your profile, location, and browsing history never enter the calculation.</p>
        <div className="formula-box">Trending score = votes × 2<sup>− age in hours / 24</sup></div>
        <p>Votes are the starting score plus community upvotes, minus downvotes. Time gradually reduces a post's trending score, halving its weight every 24 hours.</p>
        <p><strong>Latest</strong> puts the newest posts first. <strong>Top this week</strong> ranks posts from the last seven days by total votes.</p>
      </>
    ),
  },
  about: {
    title: "One feed. A shared perspective.",
    body: (
      <>
        <p>Tokertik is a community feed for useful links, thoughtful questions, and good conversations.</p>
        <p>Discover what the community finds interesting, with a ranking system you can inspect and a feed that is the same for everyone.</p>
      </>
    ),
  },
  advertise: {
    title: "Advertise on Tokertik",
    body: (
      <>
        <p>Every ad is shown to everyone who visits, in the same placements, and is always labeled "Sponsored". Ads are never targeted using your location, browsing history, or interest profiles.</p>
        <p>Ads are placed and managed by the Tokertik advertising team. To run a campaign, contact them through your course team.</p>
      </>
    ),
  },
  moderation: {
    title: "Moderation log",
    body: (
      <>
        <p>No moderation actions have been recorded.</p>
        <p>Submitted reports are saved privately for review. Reporting a post does not automatically remove it.</p>
      </>
    ),
  },
  help: {
    title: "A little help getting started.",
    body: (
      <>
        <p><strong>Read:</strong> choose Trending, Latest, or Top this week. Use the search box to find a title, topic, or author.</p>
        <p><strong>Participate:</strong> create an account to vote, share posts, and comment. Click a vote again to undo it.</p>
        <p><strong>Share:</strong> opens your device's share sheet with a direct link to a post, or copies the link if a share sheet isn't available.</p>
      </>
    ),
  },
};

export default function InfoModalContent({ topic }) {
  const entry = INFO[topic];
  if (!entry) return null;
  return (
    <>
      <h2 id="modal-title">{entry.title}</h2>
      {entry.body}
    </>
  );
}
