/**
 * Short-lived tokens proving a relay request came through the gateway.
 *
 * The relay Edge Script has its own public hostnames, so the gateway signs each
 * upstream request with a secret both scripts share. The token travels in the URL
 * because the WebSocket constructor has no portable way to set headers; the short
 * expiry keeps a logged URL from being reusable.
 *
 * Format: "<expiry unix seconds>.<hex HMAC-SHA256 of expiry>"
 */

/** Query parameter carrying the token on gateway → relay requests. */
export const RELAY_TOKEN_PARAM = "gw";

const TOKEN_TTL_SECONDS = 60;
const TOKEN_RE = /^(\d{1,12})\.([0-9a-f]{64})$/;
const encoder = new TextEncoder();

function importKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/** Create a token that expires 60 seconds after `nowMs`. */
export async function createRelayToken(secret: string, nowMs = Date.now()): Promise<string> {
  const expiry = String(Math.floor(nowMs / 1000) + TOKEN_TTL_SECONDS);
  const mac = await crypto.subtle.sign("HMAC", await importKey(secret), encoder.encode(expiry));
  const hex = Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
  return `${expiry}.${hex}`;
}

/** Check a token's signature and expiry. */
export async function verifyRelayToken(
  secret: string,
  token: string | null,
  nowMs = Date.now(),
): Promise<boolean> {
  const match = token?.match(TOKEN_RE);
  if (!match) return false;
  const [, expiry, hex] = match;
  if (Number(expiry) < Math.floor(nowMs / 1000)) return false;
  const mac = Uint8Array.from(hex.match(/../g)!, (h) => parseInt(h, 16));
  return await crypto.subtle.verify("HMAC", await importKey(secret), mac, encoder.encode(expiry));
}
