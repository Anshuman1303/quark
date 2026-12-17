import { getCrypto } from "./webcrypto";
import { toHex } from "./hex";

export const PBKDF2_ITERATIONS = 600000;
const encoder = new TextEncoder();

function hkdfParams(info) {
  return { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: encoder.encode(info) };
}

// password + username → PBKDF2 → master value, which is then split into two unrelated keys:
// - loginKey (hex): sent to the server, which stores only a bcrypt hash of it
// - unlockKey: AES-GCM key that never leaves the browser. It is extractable only so
//   savedKey.js can keep a copy across page reloads; the Kyber secret key and shared
//   secrets are plain bytes in the page anyway.
// The username is the salt, so no /prelogin round trip is needed. It is lowercased
// because usernames are case-insensitive: "Alice" and "alice" must give the same keys.
export async function deriveKeys(password, username) {
  const { subtle } = getCrypto();
  const salt = encoder.encode(`quark:salt:v1:${username.toLowerCase()}`);
  const passwordKey = await subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const master = await subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    passwordKey,
    256
  );
  const masterKey = await subtle.importKey("raw", master, "HKDF", false, ["deriveBits", "deriveKey"]);
  const loginBits = await subtle.deriveBits(hkdfParams("quark:login:v1"), masterKey, 256);
  const unlockKey = await subtle.deriveKey(
    hkdfParams("quark:unlock:v1"),
    masterKey,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
  return { loginKey: toHex(new Uint8Array(loginBits)), unlockKey };
}

// Shared secret → AES-GCM conversation key. Both sides sort the usernames, so they
// derive the same key.
export async function conversationKey(sharedSecret, userA, userB) {
  const { subtle } = getCrypto();
  const [first, second] = [userA, userB].sort();
  const base = await subtle.importKey("raw", sharedSecret, "HKDF", false, ["deriveKey"]);
  return subtle.deriveKey(
    hkdfParams(`quark:convkey:v1:${first}:${second}`),
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}
