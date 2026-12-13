import LegalPage from "./LegalPage.jsx";

const sections = [
  {
    heading: "Getting started",
    body: (
      <>
        <p>Browse the home feed sorted by Trending, Latest, or Top this week. Use the search box to find a title, topic, or author. Creating a free account lets you vote, post, comment, save posts, and join communities.</p>
        <p>A vote is one tap; tap the same arrow again to undo it.</p>
      </>
    ),
  },
  {
    heading: "Posting and communities",
    body: (
      <>
        <p>Subscribed User accounts can create a text or link post, attach an image or video (uploaded through Tokertik — pasted external media URLs aren't accepted), and assign it to a community topic. You can edit or delete your own posts at any time from your profile.</p>
        <p>Browse all communities from the Communities page, or join the ones you care about to make them easier to find again.</p>
      </>
    ),
  },
  {
    heading: "Hashtags",
    body: (
      <p>Any <code>#word</code> you type in a post's title or body becomes a clickable tag automatically. Click one anywhere it appears to filter the feed to everything tagged with it, or browse every tag in use, ranked by how often it's posted, from the Hashtags page.</p>
    ),
  },
  {
    heading: "Saving posts",
    body: (
      <p>Tap Save on any post to keep a private bookmark of it — only you can see your saved list, from your own profile.</p>
    ),
  },
  {
    heading: "Notifications",
    body: (
      <p>You're notified in-app for replies to your posts and comments, decisions on reports you've submitted, and content removed from your account — each of these can be muted individually in Settings → Notifications. Security notices (password changes, account suspension) are always sent and can't be turned off.</p>
    ),
  },
  {
    heading: "Privacy and your data",
    body: (
      <p>You control whether your profile, comment history, and vote totals are visible to others from Settings → Privacy and data. Your saved posts and the reports you've filed are always private to you. You can download a copy of your profile data at any time from that same page.</p>
    ),
  },
  {
    heading: "Premium",
    body: (
      <p>Premium removes ads from your feed and sidebar. You can subscribe or cancel at any time from Settings → Premium — it's a real account change, not a preview, though no payment is actually collected in this environment.</p>
    ),
  },
  {
    heading: "Reporting content",
    body: (
      <p>If a post, comment, or account breaks the rules, report it with a reason. A moderator reviews every report and can remove the content, suspend the account, issue a warning, or dismiss the report — you'll be notified of the decision either way.</p>
    ),
  },
  {
    heading: "Appealing a removed post or comment",
    body: (
      <p>If one of your own posts or comments is removed, you'll see it marked as removed on your profile (only you can see it there) with an "Appeal removal" option. Submit a reason and a moderator will review it again — if the appeal is approved, the content is restored.</p>
    ),
  },
  {
    heading: "Getting more help",
    body: (
      <p>Didn't find what you needed here? Submit a request from Settings → Help and support and a member of our team will respond directly on that request — you can check back there for the answer, and reopen it if the response doesn't fully resolve things.</p>
    ),
  },
  {
    heading: "Running ad campaigns",
    body: (
      <p>Advertiser accounts can create a campaign from My Ads, set a target audience by topic, cap it with a budget (it pauses itself automatically once spent), and pause or resume it at any time. New campaigns and edits go live only after an administrator approves them. A performance summary — impressions, clicks, and click-through rate — is available on the same page.</p>
    ),
  },
];

export default function HelpCenterPage() {
  return (
    <LegalPage
      title="Help Center"
      updated="December 2026"
      intro={<p>Guides to what Tokertik can do. For anything not covered here, submit a support request from Settings.</p>}
      sections={sections}
    />
  );
}
