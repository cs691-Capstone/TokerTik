import Icon from "./Icon.jsx";
import { assetUrl } from "../api.js";
import { trackAdClick } from "../adTracking.js";

export default function SponsoredPost({ ad, preview = false }) {
  return (
    <article className="post sponsored-post" aria-label="Sponsored">
      <div className="ad-icon"><Icon name="megaphone" /></div>
      <div className="post-main">
        <div className="post-meta">
          <span className="tag ad-tag">Sponsored</span>
          <span>{ad.sponsor}</span>
        </div>
        <h2 className="post-title">{ad.headline}</h2>
        {ad.body && <p className="post-body">{ad.body}</p>}
        <div className="ad-footer">
          <a
            className="button ad-cta"
            href={preview ? undefined : ad.ctaUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={preview ? (e) => e.preventDefault() : () => trackAdClick(ad)}
          >
            {ad.ctaText || "Learn more"}
            <Icon name="arrow" />
          </a>
          <span className="fine">Shown to everyone, not picked for you</span>
        </div>
      </div>
      {ad.imageUrl && <img className="ad-image" src={assetUrl(ad.imageUrl)} alt="" loading="lazy" />}
    </article>
  );
}
