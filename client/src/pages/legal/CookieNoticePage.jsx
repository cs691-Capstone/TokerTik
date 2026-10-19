import LegalPage from "./LegalPage.jsx";

const sections = [
  {
    heading: "What this notice covers",
    body: (
      <p>This notice explains what Tokertik stores in your browser and why. We've kept this simple on purpose, because we use very little of it.</p>
    ),
  },
  {
    heading: "We mostly don't use cookies",
    body: (
      <p>Most sites use browser cookies to keep you signed in. Tokertik instead uses your browser's <strong>local storage</strong> to hold your sign-in token and a few preference values. Local storage stays on your device and is only sent back to Tokertik when your browser makes a request to it — it is not automatically attached to every request the way a cookie is, and no advertising or tracking network can read it.</p>
    ),
  },
  {
    heading: "What we store, specifically",
    body: (
      <ul>
        <li>A sign-in token, so you don't have to log in every time you open Tokertik</li>
        <li>A cached copy of your basic account info (username and role), so the page can render instantly before confirming with the server</li>
      </ul>
    ),
  },
  {
    heading: "No advertising or tracking cookies",
    body: (
      <p>Tokertik does not use third-party advertising cookies or tracking pixels. Ads shown on Tokertik are contextual and shown the same way to everyone — they are not selected based on cookies, browsing history, or a personal profile.</p>
    ),
  },
  {
    heading: "Third-party links",
    body: (
      <p>Posts on Tokertik may link to external websites. If you follow one of those links, that site may set its own cookies according to its own policy, which Tokertik does not control.</p>
    ),
  },
  {
    heading: "Managing or clearing this storage",
    body: (
      <p>You can clear local storage at any time from your browser's settings (usually under "Site data" or "Privacy"). Doing so will simply log you out of Tokertik on that device — it will not affect your account or content.</p>
    ),
  },
  {
    heading: "Changes to this notice",
    body: (
      <p>If Tokertik's use of cookies or local storage changes, we'll update this notice and the "Last updated" date above.</p>
    ),
  },
];

export default function CookieNoticePage() {
  return (
    <LegalPage
      title="Cookie Notice"
      updated="October 2026"
      intro={<p>This Cookie Notice is part of our <a href="#privacy">Privacy Policy</a> and explains the specific browser storage Tokertik uses.</p>}
      sections={sections}
    />
  );
}
