import LegalPage from "./LegalPage.jsx";

const sections = [
  {
    heading: "Acceptance",
    body: (
      <p>By creating an account or otherwise using Tokertik ("the Service"), you agree to these Terms of Service. If you do not agree, do not use the Service.</p>
    ),
  },
  {
    heading: "License to use the app",
    body: (
      <p>We grant you a limited, non-exclusive, non-transferable, revocable license to access and use Tokertik for your own personal, non-commercial use, subject to these Terms. You may not sublicense, resell, or redistribute access to the Service.</p>
    ),
  },
  {
    heading: "Eligibility",
    body: (
      <>
        <p>You must be at least 13 years old to use Tokertik. If you are under the age of majority where you live, you may only use the Service with the involvement of a parent or guardian.</p>
        <p>You must provide accurate account information and are responsible for keeping your login credentials secure.</p>
      </>
    ),
  },
  {
    heading: "Subscriptions, pricing, and billing",
    body: (
      <>
        <p>Core features — browsing, posting, voting, and commenting — are free. Tokertik also offers an optional Premium subscription (an ad-free experience and additional customization) for a recurring fee, billed through a third-party, PCI-compliant payment processor.</p>
        <p>We do not store your full card number. We retain only transaction references and your subscription status. Billing, renewal, and cancellation are handled by the payment processor according to its own terms; cancelling stops future charges but does not automatically refund past ones unless required by law or stated otherwise.</p>
      </>
    ),
  },
  {
    heading: "Your content and recordings",
    body: (
      <>
        <p>"Your Content" means the text posts, links, comments, and images you submit to Tokertik. You retain ownership of Your Content. By posting it, you grant Tokertik a worldwide, royalty-free license to host, store, display, and distribute it as part of operating the Service.</p>
        <p>Tokertik does not currently provide any audio or video recording feature, so this section is limited to the text and image content described above.</p>
      </>
    ),
  },
  {
    heading: "Recording other people",
    body: (
      <p>Tokertik has no built-in audio or video recording functionality. If you post content that includes information about another person, you are responsible for having any consent required by law and for complying with the Acceptable Use rules below.</p>
    ),
  },
  {
    heading: "Third-party services",
    body: (
      <p>The Service relies on third-party providers for hosting, sign-in, content moderation assistance, and payment processing, and may link out to external websites through user-submitted links. We are not responsible for the content, policies, or practices of any third-party site or service, and your use of them is governed by their own terms.</p>
    ),
  },
  {
    heading: "Acceptable use",
    body: (
      <>
        <p>When using Tokertik, you agree to:</p>
        <ul>
          <li>Be civil, and not harass, threaten, or impersonate others</li>
          <li>Avoid spam or self-promotion unrelated to the community</li>
          <li>Link to original sources rather than copied material</li>
          <li>Report content you believe violates these Terms rather than retaliating</li>
          <li>Not post illegal content, malware, or attempt to disrupt, scrape, or reverse engineer the Service</li>
          <li>Not attempt to circumvent moderation decisions or evade an account suspension</li>
        </ul>
      </>
    ),
  },
  {
    heading: "Our intellectual property",
    body: (
      <p>The Tokertik name, logo, visual design, and underlying software are owned by the Tokertik team and protected by intellectual property law. Except for Your Content, nothing in these Terms transfers any ownership of Tokertik's intellectual property to you.</p>
    ),
  },
  {
    heading: "Disclaimers",
    body: (
      <p>The Service is provided "as is" and "as available," without warranties of any kind, express or implied, including fitness for a particular purpose or non-infringement. We do not warrant that the Service will be uninterrupted, secure, or error-free, or that content posted by other users is accurate.</p>
    ),
  },
  {
    heading: "Limitation of liability",
    body: (
      <p>To the fullest extent permitted by law, Tokertik will not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Service. Our total liability for any claim relating to the Service is limited to the amount, if any, you paid us in the twelve months before the claim arose.</p>
    ),
  },
  {
    heading: "Indemnification",
    body: (
      <p>You agree to indemnify and hold Tokertik harmless from any claims, damages, or expenses arising from your use of the Service, Your Content, or your violation of these Terms.</p>
    ),
  },
  {
    heading: "Termination",
    body: (
      <p>We may suspend or terminate your account if you violate these Terms or the Acceptable Use rules. You may delete your own account at any time from your account settings; doing so removes your access and, subject to our Privacy Policy, your personal data.</p>
    ),
  },
  {
    heading: "App Store terms",
    body: (
      <p>Tokertik is currently offered only as a web application and is not distributed through any app store. If we release a native app in the future through a platform such as the Apple App Store or Google Play, that platform's own usage terms will apply in addition to these Terms.</p>
    ),
  },
  {
    heading: "Governing law",
    body: (
      <p>These Terms are governed by the laws of <strong>[your state/country — to be completed by the team]</strong>, without regard to its conflict-of-law principles.</p>
    ),
  },
  {
    heading: "Dispute resolution",
    body: (
      <p>If a dispute arises, we encourage you to first contact us so we can try to resolve it informally. If it cannot be resolved informally, the dispute will be handled in accordance with the governing law stated above.</p>
    ),
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="October 2026"
      intro={<p>These Terms of Service ("Terms") govern your access to and use of Tokertik. Please read them carefully.</p>}
      sections={sections}
    />
  );
}
