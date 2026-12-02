/// <reference path="../types/config-studio.d.ts" />
import type { ConfigStudioAPI } from '../types/config-studio';

/** Return the active ConfigStudio runtime bridge when running inside the Core sandbox or Node tests. */
export function getCS(): ConfigStudioAPI | undefined {
  if (typeof window !== 'undefined' && window.ConfigStudio) {
    return window.ConfigStudio;
  }
  return (globalThis as unknown as { ConfigStudio?: ConfigStudioAPI }).ConfigStudio;
}

/** Return the ConfigStudio runtime bridge or throw when accessed outside Core. */
export function requireCS(): ConfigStudioAPI {
  const cs = getCS();
  if (!cs) {
    throw new Error('ConfigStudio runtime bridge is not available');
  }
  return cs;
}

/** Escape HTML special characters for safe interpolation into template fragments. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Wrap a string safely in POSIX single quotes for remote or local shell commands. */
export function shellQuote(value: unknown): string {
  return `'${String(value ?? '').replace(/'/g, `'\\''`)}'`;
}

type NodeBufferLike = {
  from(input: string, encoding: 'utf8' | 'base64'): { toString(encoding: 'utf8' | 'base64'): string };
};

function getNodeBuffer(): NodeBufferLike | undefined {
  return (globalThis as unknown as { Buffer?: NodeBufferLike }).Buffer;
}

/** Encode a UTF-8 string into Base64 across both browser and Node environments. */
export function encodeUtf8Base64(text: string): string {
  const buf = getNodeBuffer();
  if (buf && typeof btoa === 'undefined') {
    return buf.from(text, 'utf8').toString('base64');
  }
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/** Decode a Base64 string back into UTF-8 across both browser and Node environments. */
export function decodeUtf8Base64(base64: string): string {
  const buf = getNodeBuffer();
  if (buf && typeof atob === 'undefined') {
    return buf.from(base64, 'base64').toString('utf8');
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}
