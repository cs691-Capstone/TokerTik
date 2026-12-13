export async function shareLink(url, title) {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return "shared";
    } catch (err) {
      if (err?.name === "AbortError") return "canceled";
    }
  }
  try {
    if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    // Clipboard API needs a secure context (HTTPS/localhost); fall back for plain HTTP.
  }
  try {
    // Everything outside an open <dialog> (e.g. the post detail modal) is inert per the
    // HTML spec, so a textarea appended to document.body could never receive focus there.
    const host = document.querySelector("dialog[open]") || document.body;
    const textarea = document.createElement("textarea");
    textarea.value = url;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    host.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const copied = document.execCommand("copy");
    host.removeChild(textarea);
    if (!copied) throw new Error("execCommand failed");
    return "copied";
  } catch {
    return "failed";
  }
}
