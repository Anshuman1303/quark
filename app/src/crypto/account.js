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

// The login key for a user, given the salt the server returned.
export async function loginKeyFor(password, saltHex) {
  const { loginKey } = await deriveKeys(password, fromHex(saltHex));
  return loginKey;
}

// Opens the locked secret key returned by /login or /api/me.
// Throws on a wrong password (the GCM check fails).
export async function unlockAccount(password, me) {
  const { unlockKey } = await deriveKeys(password, fromHex(me.salt));
  const secretKey = await open(unlockKey, me.skIv, me.lockedSk, labels.secretKey(me.username));
  return { username: me.username, secretKey, unlockKey };
}
