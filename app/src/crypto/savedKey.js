import { getCrypto } from "./webcrypto";
import { seal, open } from "./aead";
import { fromHex } from "./hex";

// Keeps the unlock key across page reloads, so the password is only typed at login.
// The copy in localStorage is locked with the sessionKey, which lives only in the server
// session (logout destroys it), so the stored copy alone is useless. It must never be
// sent to the server: together with the sessionKey it would open the unlock key.
const STORAGE_KEY = "quark:unlockKey";
// The sessionKey is random for each login, so it alone ties the copy to this user.
const LABEL = "quark:saved:v1";

function importAesKey(raw, usages) {
  return getCrypto().subtle.importKey("raw", raw, "AES-GCM", false, usages);
}

export async function saveUnlockKey(unlockKey, sessionKey) {
  try {
    const raw = new Uint8Array(await getCrypto().subtle.exportKey("raw", unlockKey));
    const wrapKey = await importAesKey(fromHex(sessionKey), ["encrypt"]);
    const saved = await seal(wrapKey, raw, LABEL);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Storage blocked or full: the user just logs in again after a reload.
  }
}

// Returns null if there is nothing to load or it does not open (e.g. another session's copy).
export async function loadUnlockKey(sessionKey) {
  try {
    const { iv, ct } = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const wrapKey = await importAesKey(fromHex(sessionKey), ["decrypt"]);
    const raw = await open(wrapKey, iv, ct, LABEL);
    return await importAesKey(raw, ["encrypt", "decrypt"]);
  } catch {
    return null;
  }
}

export function forgetUnlockKey() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: there is nothing saved to remove.
  }
}
