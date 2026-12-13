import { generateKeyPair } from "./kyber";
import { newSalt, deriveKeys } from "./keys";
import { seal, open, labels } from "./aead";
import { toHex, fromHex } from "./hex";

// Everything the server needs to create an account. The secret key is locked with the
// unlock key, so the server stores it without being able to read it.
export async function createAccount(username, password) {
  const salt = newSalt();
  const { loginKey, unlockKey } = await deriveKeys(password, salt);
  const { publicKey, secretKey } = generateKeyPair();
  const locked = await seal(unlockKey, secretKey, labels.secretKey(username));
  return {
    username,
    salt: toHex(salt),
    loginKey,
    publicKey: toHex(publicKey),
    lockedSk: locked.ct,
    skIv: locked.iv,
  };
}

// Both keys for logging in, given the salt from /prelogin: the login key is sent to
// /login, the unlock key then opens the locked secret key /login returns.
export function deriveLoginKeys(password, saltHex) {
  return deriveKeys(password, fromHex(saltHex));
}

// Opens the locked secret key from /login or /api/me (`me`). Throws if the unlock key
// is wrong (the GCM check fails).
export async function openAccount(unlockKey, me) {
  const secretKey = await open(unlockKey, me.skIv, me.lockedSk, labels.secretKey(me.username));
  return { username: me.username, secretKey, unlockKey };
}

// Unlocking after a page reload: the password is all that's needed.
export async function unlockAccount(password, me) {
  const { unlockKey } = await deriveLoginKeys(password, me.salt);
  return openAccount(unlockKey, me);
}
