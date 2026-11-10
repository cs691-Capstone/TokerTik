export function renderHashtags(text, onSelect) {
  if (!text) return text;
  return text.split(/(#[a-z0-9_]{2,30})/gi).map((part, i) =>
    /^#[a-z0-9_]{2,30}$/i.test(part)
      ? <button key={i} type="button" className="text-button" onClick={() => onSelect(part.slice(1).toLowerCase())}>{part}</button>
      : part
  );
}
