"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var index_exports = {};
__export(index_exports, {
  decodeUtf8Base64: () => decodeUtf8Base64,
  encodeUtf8Base64: () => encodeUtf8Base64,
  escapeHtml: () => escapeHtml,
  getCS: () => getCS,
  requireCS: () => requireCS,
  shellQuote: () => shellQuote
});
module.exports = __toCommonJS(index_exports);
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
