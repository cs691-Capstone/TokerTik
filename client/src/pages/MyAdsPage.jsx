import { useEffect, useState } from "react";
import { api, IMAGE_TYPES, checkImageFile, uploadImage } from "../api.js";
import AdCard from "../components/AdCard.jsx";
import SponsoredPost from "../components/SponsoredPost.jsx";
import AdminIcon from "../components/AdminIcon.jsx";
import { COMMUNITIES } from "../communities.js";

const EMPTY_FORM = {
  headline: "",
  body: "",
  ctaText: "Learn more",
  ctaUrl: "",
  sponsor: "",
  imageUrl: "",
  theme: "sand",
  placement: "sidebar",
  startsAt: "",
  endsAt: "",
  targetTopics: [],
  budget: "",
};

const day = (value) => (value ? String(value).slice(0, 10) : "");
const localMidnightISO = (value) => (value ? new Date(`${value}T00:00:00`).toISOString() : "");
const STATUS_LABEL = { active: "Live", paused: "Paused", pending: "Pending review", rejected: "Rejected" };
const ctr = (ad) => (ad.impressions ? (ad.clicks / ad.impressions) * 100 : 0);

function formFromAd(ad) {
  return {
    ...EMPTY_FORM,
    ...Object.fromEntries(Object.keys(EMPTY_FORM).map((key) => [key, ad[key] ?? EMPTY_FORM[key]])),
    startsAt: day(ad.startsAt),
    endsAt: day(ad.endsAt),
  };
}

export default function MyAdsPage({ onToast }) {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function load() {
    try {
      setAds(await api.get("/ads/mine"));
      setLoadError("");
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startNew() {
    setForm(EMPTY_FORM);
    setFormError("");
    setEditingId("new");
  }

  function startEdit(ad) {
    setForm(formFromAd(ad));
    setFormError("");
    setEditingId(ad._id);
  }

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function toggleTargetTopic(slug) {
    setForm((f) => ({
      ...f,
      targetTopics: f.targetTopics.includes(slug) ? f.targetTopics.filter((s) => s !== slug) : [...f.targetTopics, slug],
    }));
  }

  async function handleImageFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setFormError("");
    setUploading(true);
    try {
      checkImageFile(file);
      setField("imageUrl", await uploadImage(file));
    } catch (err) {
      setFormError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = { ...form, startsAt: localMidnightISO(form.startsAt), endsAt: localMidnightISO(form.endsAt), budget: form.budget !== "" ? Number(form.budget) : null };
      if (editingId === "new") await api.post("/ads/mine", payload);
      else await api.put(`/ads/mine/${editingId}`, payload);
      setEditingId(null);
      await load();
      onToast(editingId === "new" ? "Ad submitted for review." : "Ad updated and resubmitted for review.");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(ad) {
    if (!window.confirm(`Delete "${ad.headline}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/ads/mine/${ad._id}`);
      await load();
      onToast("Ad deleted.");
    } catch (err) {
      onToast(err.message);
    }
  }

  async function togglePause(ad) {
    const paused = ad.status !== "paused";
    try {
      await api.put(`/ads/mine/${ad._id}/pause`, { paused });
      await load();
      onToast(paused ? "Ad paused." : "Ad resumed.");
    } catch (err) {
      onToast(err.message);
    }
  }

  function exportReport() {
    const rows = ads.map((a) => ({
      headline: a.headline,
      sponsor: a.sponsor,
      placement: a.placement,
      status: a.status,
      impressions: a.impressions,
      clicks: a.clicks,
      ctr: ctr(a).toFixed(2),
    }));
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tokertik-ad-performance.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalImpressions = ads.reduce((s, a) => s + a.impressions, 0);
  const totalClicks = ads.reduce((s, a) => s + a.clicks, 0);
  const overallCtr = totalImpressions ? (totalClicks / totalImpressions) * 100 : 0;

  const input = (name, label, props = {}) => (
    <>
      <label htmlFor={`myad-${name}`}>{label}</label>
      <input id={`myad-${name}`} value={form[name]} onChange={(e) => setField(name, e.target.value)} {...props} />
    </>
  );

  const select = (name, label, options) => (
    <>
      <label htmlFor={`myad-${name}`}>{label}</label>
      <select id={`myad-${name}`} value={form[name]} onChange={(e) => setField(name, e.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </>
  );

  return (
    <section className="admin-ads" aria-label="My ads">
      <div className="admin-head">
        <div>
          <h1>My ads</h1>
          <p>Submit an ad for review. New ads and edits go live only after an administrator approves them.</p>
        </div>
        <div>
          {ads.length > 0 && <button className="button" onClick={exportReport}><AdminIcon name="download" /> Download report</button>}
          <button className="button green" onClick={startNew}>New ad</button>
        </div>
      </div>

      {ads.length > 0 && (
        <div className="dashboard-stats">
          {[
            ["Campaigns", ads.length, "Total submitted"],
            ["Impressions", totalImpressions, "Across all campaigns"],
            ["Clicks", totalClicks, "Across all campaigns"],
            ["Click-through rate", `${overallCtr.toFixed(2)}%`, "Clicks ÷ impressions"],
          ].map(([label, value, detail], i) => (
            <div className={`panel metric metric-${i}`} key={label}>
              <span>{label}</span>
              <span className="metric-icon"><AdminIcon name={["megaphone", "pulse", "flag", "clock"][i]} /></span>
              <strong>{typeof value === "number" ? value.toLocaleString() : value}</strong>
              <small>{detail}</small>
            </div>
          ))}
        </div>
      )}

      {editingId && (
        <div className="admin-editor card">
          <form onSubmit={handleSave}>
            <h2>{editingId === "new" ? "New ad" : "Edit ad"}</h2>
            <div className="admin-grid">
              <div>
                {input("sponsor", "Sponsor", { required: true, maxLength: 60 })}
                {input("headline", "Headline", { required: true, maxLength: 90 })}
                <label htmlFor="myad-body">Body</label>
                <textarea id="myad-body" value={form.body} maxLength={240} onChange={(e) => setField("body", e.target.value)} />
                {input("ctaText", "Button text", { maxLength: 30 })}
                {input("ctaUrl", "Button link", { type: "url", required: true, placeholder: "https://" })}
                {input("imageUrl", "Image (optional): paste a URL or upload", { placeholder: "https://… or upload below" })}
                <input
                  type="file"
                  accept={IMAGE_TYPES}
                  aria-label="Upload an ad image"
                  disabled={uploading}
                  onChange={handleImageFile}
                />
                {uploading && <div className="fine">Uploading…</div>}
                {form.imageUrl && (
                  <button type="button" className="button" onClick={() => setField("imageUrl", "")}>Remove image</button>
                )}
              </div>
              <div>
                {select("placement", "Placement", ["sidebar", "feed"])}
                {select("theme", "Color theme", ["sand", "forest", "ink", "mint"])}
                {input("startsAt", "Start date (optional)", { type: "date" })}
                {input("endsAt", "End date (optional)", { type: "date" })}
                {input("budget", "Budget in USD (optional)", { type: "number", min: "1", step: "0.01", placeholder: "Unlimited" })}
                <p className="fine">Pauses the campaign automatically once fully spent ($0.01 per view).</p>
                <label>Target audience (optional)</label>
                <p className="fine">Only shown to people interested in these topics. Leave empty to show to everyone.</p>
                <div className="settings-chips">
                  {COMMUNITIES.map((c) => (
                    <button key={c.slug} type="button" aria-pressed={form.targetTopics.includes(c.slug)} className={form.targetTopics.includes(c.slug) ? "chosen" : ""} onClick={() => toggleTargetTopic(c.slug)}>
                      {form.targetTopics.includes(c.slug) ? "✓ " : ""}{c.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="admin-preview">
                <h3>Preview</h3>
                {form.placement === "feed" ? (
                  <SponsoredPost ad={form} preview />
                ) : (
                  <AdCard ad={form} preview />
                )}
              </div>
            </div>
            <div className="form-error" role="alert">{formError}</div>
            <div className="admin-actions">
              <button className="button green" disabled={saving || uploading}>Submit for review</button>
              <button type="button" className="button" onClick={() => setEditingId(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-table-wrap card">
        {loading ? (
          <p className="loading">Loading ads…</p>
        ) : loadError ? (
          <p className="form-error">{loadError}</p>
        ) : ads.length === 0 ? (
          <p className="loading">No ads yet. Submit the first one.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ad</th>
                <th>Placement</th>
                <th>Status</th>
                <th>Budget</th>
                <th>Views</th>
                <th>Clicks</th>
                <th>CTR</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {ads.map((ad) => (
                <tr key={ad._id}>
                  <td>
                    <strong>{ad.headline}</strong>
                    <div className="fine">{ad.sponsor}</div>
                  </td>
                  <td>{ad.placement}</td>
                  <td><span className={`status status-${ad.status}`}>{STATUS_LABEL[ad.status] || ad.status}</span></td>
                  <td>{ad.budget != null ? `$${ad.spend.toFixed(2)} / $${ad.budget.toFixed(2)}` : "Unlimited"}</td>
                  <td>{ad.impressions}</td>
                  <td>{ad.clicks}</td>
                  <td>{ctr(ad).toFixed(1)}%</td>
                  <td className="admin-row-actions">
                    {(ad.status === "active" || ad.status === "paused") && (
                      <button className="button" onClick={() => togglePause(ad)}>
                        {ad.status === "active" ? "Pause" : "Resume"}
                      </button>
                    )}
                    <button className="button" onClick={() => startEdit(ad)}>Edit</button>
                    <button className="button danger" onClick={() => handleDelete(ad)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
