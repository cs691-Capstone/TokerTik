import { useRef, useState } from "react";
import { IMAGE_TYPES, checkImageFile, uploadImage } from "../api.js";
import { COMMUNITIES } from "../communities.js";

export default function ShareModalContent({ onSubmit }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const fileInput = useRef(null);

  function clearImage() {
    if (fileInput.current) fileInput.current.value = "";
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
  }

  function handleFile(e) {
    const chosen = e.target.files[0];
    if (!chosen) return clearImage();
    try {
      checkImageFile(chosen);
    } catch (err) {
      e.target.value = "";
      clearImage();
      return setError(err.message);
    }
    if (preview) URL.revokeObjectURL(preview);
    setError("");
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setError("");
    try {
      const fields = Object.fromEntries(new FormData(form));
      const imageUrl = file ? await uploadImage(file) : "";
      await onSubmit({ ...fields, imageUrl });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 id="modal-title">Share something worth a read.</h2>
      <p>A good link, a thoughtful question, or a conversation starter.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required minLength={5} maxLength={180} placeholder="What would you like to share?" />
        <label htmlFor="topic">Community</label>
        <select id="topic" name="topic" defaultValue="general">
          {COMMUNITIES.map((community) => <option key={community.slug} value={community.slug}>{community.name}</option>)}
        </select>
        <label htmlFor="url">
          Link <span className="fine">(optional)</span>
        </label>
        <input id="url" name="url" type="url" placeholder="https://" />
        <label htmlFor="body">
          Your thoughts <span className="fine">(optional)</span>
        </label>
        <textarea id="body" name="body" maxLength={5000} placeholder="Add a little context…" />
        <label htmlFor="image">
          Image <span className="fine">(optional, JPEG, PNG, WebP or GIF up to 5 MB)</span>
        </label>
        <input id="image" ref={fileInput} type="file" accept={IMAGE_TYPES} onChange={handleFile} />
        {preview && (
          <div className="image-preview">
            <img src={preview} alt="Selected image preview" />
            <button type="button" className="button" onClick={clearImage}>Remove image</button>
          </div>
        )}
        <p className="fine">Please be civil, avoid spam, and link to original sources.</p>
        <div className="form-error" role="alert">{error}</div>
        <button className="button green submit" disabled={submitting}>
          {submitting && file ? "Uploading…" : "Publish post"}
        </button>
      </form>
    </>
  );
}
