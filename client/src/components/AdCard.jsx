import { assetUrl } from "../api.js";
import { trackAdClick } from "../adTracking.js";
import Icon from "./Icon.jsx";

export default function AdCard({ ad, preview = false }) {
  return (
    <section className={`ad-card theme-${ad.theme || "sand"}`} aria-label="Sponsored">
      <span className="ad-label">Sponsored</span>
      <h3>{ad.headline}</h3>
      {ad.body && <p>{ad.body}</p>}
      {ad.imageUrl && <img className="ad-image" src={assetUrl(ad.imageUrl)} alt="" loading="lazy" />}
      <div className="ad-footer">
        <a
          className="button gold"
          href={preview ? undefined : ad.ctaUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={preview ? (e) => e.preventDefault() : () => trackAdClick(ad)}
        >
          {ad.ctaText || "Learn more"}
          <Icon name="arrow" />
        </a>
        <span className="ad-sponsor">{ad.sponsor}</span>
      </div>
    </section>
  );
}
