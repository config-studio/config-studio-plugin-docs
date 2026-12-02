function getCS() {
  if (typeof window !== "undefined" && window.ConfigStudio) {
    return window.ConfigStudio;
  }
  return globalThis.ConfigStudio;
}
function requireCS() {
  const cs = getCS();
  if (!cs) {
    throw new Error("ConfigStudio runtime bridge is not available");
  }
  return cs;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function shellQuote(value) {
  return `'${String(value ?? "").replace(/'/g, `'\\''`)}'`;
}
function getNodeBuffer() {
  return globalThis.Buffer;
}
function encodeUtf8Base64(text) {
  const buf = getNodeBuffer();
  if (buf && typeof btoa === "undefined") {
    return buf.from(text, "utf8").toString("base64");
  }
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
function decodeUtf8Base64(base64) {
  const buf = getNodeBuffer();
  if (buf && typeof atob === "undefined") {
    return buf.from(base64, "base64").toString("utf8");
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}
export {
  decodeUtf8Base64,
  encodeUtf8Base64,
  escapeHtml,
  getCS,
  requireCS,
  shellQuote
};
