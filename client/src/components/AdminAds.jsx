import { useEffect, useState } from "react";
import { api, IMAGE_TYPES, checkImageFile, uploadImage } from "../api.js";
import AdCard from "./AdCard.jsx";
import SponsoredPost from "./SponsoredPost.jsx";

const EMPTY_FORM = {
  headline: "",
  body: "",
  ctaText: "Learn more",
  ctaUrl: "",
  sponsor: "",
  imageUrl: "",
  theme: "sand",
  placement: "sidebar",
  status: "active",
  startsAt: "",
  endsAt: "",
};

const day = (value) => (value ? String(value).slice(0, 10) : "");
const localMidnightISO = (value) => (value ? new Date(`${value}T00:00:00`).toISOString() : "");
const STATUS_LABEL = { active: "Live", paused: "Paused", pending: "Pending review", rejected: "Rejected" };

function formFromAd(ad) {
  return {
    ...EMPTY_FORM,
    ...Object.fromEntries(Object.keys(EMPTY_FORM).map((key) => [key, ad[key] ?? EMPTY_FORM[key]])),
    startsAt: day(ad.startsAt),
    endsAt: day(ad.endsAt),
  };
}

export default function AdminAds({ onToast }) {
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
      setAds(await api.get("/ads/admin"));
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
      const payload = { ...form, startsAt: localMidnightISO(form.startsAt), endsAt: localMidnightISO(form.endsAt) };
      if (editingId === "new") await api.post("/ads/admin", payload);
      else await api.put(`/ads/admin/${editingId}`, payload);
      setEditingId(null);
      await load();
      onToast(editingId === "new" ? "Ad created." : "Ad updated.");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(ad) {
    const status = ad.status === "active" ? "paused" : "active";
    try {
      await api.put(`/ads/admin/${ad._id}`, { status });
      await load();
      onToast(status === "active" ? "Ad resumed." : "Ad paused.");
    } catch (err) {
      onToast(err.message);
    }
  }

  async function setApproval(ad, status) {
    try {
      await api.put(`/ads/admin/${ad._id}`, { status });
      await load();
      onToast(status === "active" ? "Ad approved and live." : "Ad rejected.");
    } catch (err) {
      onToast(err.message);
    }
  }

  async function handleDelete(ad) {
    if (!window.confirm(`Delete "${ad.headline}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/ads/admin/${ad._id}`);
      await load();
      onToast("Ad deleted.");
    } catch (err) {
      onToast(err.message);
    }
  }

  const input = (name, label, props = {}) => (
    <>
      <label htmlFor={`ad-${name}`}>{label}</label>
      <input id={`ad-${name}`} value={form[name]} onChange={(e) => setField(name, e.target.value)} {...props} />
    </>
  );

  const select = (name, label, options) => (
    <>
      <label htmlFor={`ad-${name}`}>{label}</label>
      <select id={`ad-${name}`} value={form[name]} onChange={(e) => setField(name, e.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </>
  );

  return (
    <section className="admin-ads" aria-label="Manage ads">
      <div className="admin-head">
        <div>
          <h1>Manage ads</h1>
          <p>Ads are shown to everyone in the same placements and are always labeled "Sponsored".</p>
        </div>
        <button className="button green" onClick={startNew}>New ad</button>
      </div>

      {editingId && (
        <div className="admin-editor card">
          <form onSubmit={handleSave}>
            <h2>{editingId === "new" ? "New ad" : "Edit ad"}</h2>
            <div className="admin-grid">
              <div>
                {input("sponsor", "Sponsor", { required: true, maxLength: 60 })}
                {input("headline", "Headline", { required: true, maxLength: 90 })}
                <label htmlFor="ad-body">Body</label>
                <textarea id="ad-body" value={form.body} maxLength={240} onChange={(e) => setField("body", e.target.value)} />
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
                {select("status", "Status", ["active", "paused"])}
                {input("startsAt", "Start date (optional)", { type: "date" })}
                {input("endsAt", "End date (optional)", { type: "date" })}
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
              <button className="button green" disabled={saving || uploading}>Save ad</button>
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
          <p className="loading">No ads yet. Create the first one.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ad</th>
                <th>Submitted by</th>
                <th>Placement</th>
                <th>Status</th>
                <th>Views</th>
                <th>Clicks</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {[...ads].sort((a, b) => (a.status === "pending") === (b.status === "pending") ? 0 : a.status === "pending" ? -1 : 1).map((ad) => (
                <tr key={ad._id}>
                  <td>
                    <strong>{ad.headline}</strong>
                    <div className="fine">{ad.sponsor}</div>
                  </td>
                  <td>{ad.owner?.username || "—"}</td>
                  <td>{ad.placement}</td>
                  <td><span className={`status status-${ad.status}`}>{STATUS_LABEL[ad.status] || ad.status}</span></td>
                  <td>{ad.impressions}</td>
                  <td>{ad.clicks}</td>
                  <td className="admin-row-actions">
                    {ad.status === "pending" || ad.status === "rejected" ? (
                      <button className="button" onClick={() => setApproval(ad, "active")}>Approve</button>
                    ) : (
                      <button className="button" onClick={() => toggleStatus(ad)}>
                        {ad.status === "active" ? "Pause" : "Resume"}
                      </button>
                    )}
                    {ad.status === "pending" && (
                      <button className="button danger" onClick={() => setApproval(ad, "rejected")}>Reject</button>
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
