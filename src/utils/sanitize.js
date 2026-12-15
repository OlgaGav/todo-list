import DOMPurify from "dompurify";

// Strips all HTML tags and returns plain text (entities decoded)
export function sanitizeText(input) {
  if (typeof input !== "string") return "";
  const html = DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "").trim();
}