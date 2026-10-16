import { api } from "./api.js";

export function trackAdClick(ad) {
  if (ad._id) api.post(`/ads/${ad._id}/click`).catch(() => {});
}
