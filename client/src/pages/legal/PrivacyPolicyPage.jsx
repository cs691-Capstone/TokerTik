import LegalPage from "./LegalPage.jsx";

const sections = [
  {
    heading: "Overview",
    body: (
      <p>Tokertik is built around a simple idea: the feed should be the same for everyone, ranked by community votes and time — not by tracking you. This Privacy Policy explains what information we collect, how we use it, and what we deliberately do not do.</p>
    ),
  },
  {
    heading: "Information we collect",
    body: (
      <ul>
        <li><strong>Account information:</strong> username, email address, and a securely hashed password (we never store your actual password).</li>
        <li><strong>Content you create:</strong> posts, comments, votes, saved posts, and reports you submit.</li>
        <li><strong>Optional profile information:</strong> display name and bio, if you choose to add them.</li>
        <li><strong>Technical information:</strong> basic request data (such as IP address and timestamps) used for security and abuse prevention.</li>
        <li><strong>Subscription status:</strong> whether you have an active Premium subscription, and a payment transaction reference — never your full card number.</li>
      </ul>
    ),
  },
  {
    heading: "How we use information",
    body: (
      <p>We use this information to operate the feed, authenticate your account, let you vote/comment/post, process Premium subscriptions, respond to content reports, and keep the Service secure.</p>
    ),
  },
  {
    heading: "What we don't do",
    body: (
      <>
        <p>Consistent with Tokertik's design, we do not:</p>
        <ul>
          <li>Track your location</li>
          <li>Collect your browsing history outside Tokertik</li>
          <li>Build advertising or interest profiles about you</li>
          <li>Sell your personal data to anyone</li>
          <li>Personalize the main feed's ranking based on your behavior</li>
        </ul>
      </>
    ),
  },
  {
    heading: "Cookies and similar technologies",
    body: (
      <p>See our <a href="#cookies">Cookie Notice</a> for details on the specific storage technologies Tokertik uses to keep you signed in.</p>
    ),
  },
  {
    heading: "Sharing of information",
    body: (
      <p>We share information only with service providers who help us run Tokertik — such as our hosting provider, payment processor, and content-moderation tooling — and only as needed to provide the Service. We do not sell personal data or share it with advertisers for targeting purposes. Ads shown on Tokertik are contextual, not based on your personal data.</p>
    ),
  },
  {
    heading: "Data retention",
    body: (
      <p>We keep your information while your account is active. If you delete your account, we delete or anonymize your personal data, except where we are required to retain limited records (for example, to resolve an open content report or comply with the law).</p>
    ),
  },
  {
    heading: "Your rights and choices",
    body: (
      <ul>
        <li>Control whether your comment history and vote totals are shown on your public profile, from your Privacy settings.</li>
        <li>Download a copy of your data from your account settings.</li>
        <li>Request deletion of your account at any time.</li>
        <li>Contact us with any privacy question or request.</li>
      </ul>
    ),
  },
  {
    heading: "Children's privacy",
    body: (
      <p>Tokertik is not directed at children under 13, and we do not knowingly collect personal information from them. If you believe a child has provided us with personal information, please contact us so we can remove it.</p>
    ),
  },
  {
    heading: "Security",
    body: (
      <p>We use reasonable technical measures — including password hashing and access controls — to protect your information. No method of storage or transmission is completely secure, and we cannot guarantee absolute security.</p>
    ),
  },
  {
    heading: "Changes to this policy",
    body: (
      <p>We may update this Privacy Policy from time to time. We will update the "Last updated" date above, and will make reasonable efforts to notify you of material changes.</p>
    ),
  },
  {
    heading: "Contact us",
    body: (
      <p>Questions about this Privacy Policy can be sent to <strong>[team contact email — to be completed by the team]</strong>.</p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="October 2026"
      intro={<p>This Privacy Policy describes how Tokertik collects, uses, and protects your information.</p>}
      sections={sections}
    />
  );
}
