const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getToken() {
  return localStorage.getItem("tokertik_token");
}

export function setSession(token, user) {
  localStorage.setItem("tokertik_token", token);
  localStorage.setItem("tokertik_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("tokertik_token");
  localStorage.removeItem("tokertik_user");
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("tokertik_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Unable to complete that request.");
  return data;
}

export const IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";
export const MAX_IMAGE_MB = 5;

export function assetUrl(path) {
  return typeof path === "string" && path.startsWith("/uploads/") ? `${API_BASE}${path}` : path;
}

export async function uploadImage(file) {
  const body = new FormData();
  body.append("image", file);
  const token = getToken();
  const response = await fetch(`${API_BASE}/api/uploads`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Image upload failed.");
  return data.url;
}

export function checkImageFile(file) {
  if (!IMAGE_TYPES.split(",").includes(file.type)) throw new Error("Choose a JPEG, PNG, WebP, or GIF image.");
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`Image must be ${MAX_IMAGE_MB} MB or smaller.`);
}

export const VIDEO_TYPES = "video/mp4,video/webm";
export const MAX_VIDEO_MB = 25;

export async function uploadVideo(file) {
  const body = new FormData();
  body.append("video", file);
  const token = getToken();
  const response = await fetch(`${API_BASE}/api/uploads/video`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Video upload failed.");
  return data.url;
}

export function checkVideoFile(file) {
  if (!VIDEO_TYPES.split(",").includes(file.type)) throw new Error("Choose an MP4 or WebM video.");
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`Video must be ${MAX_VIDEO_MB} MB or smaller.`);
}

export const api = {
  getModerationThreshold: () => request("/profiles/me/notifications/moderation"),
  saveModerationThreshold: (threshold) => request("/profiles/me/notifications/moderation", {
    method: "PUT",
    body: JSON.stringify({ threshold }),
  }),
  get: (path) => request(path),
  post: (path, body = {}) => request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body = {}) => request(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: "DELETE" }),
};
