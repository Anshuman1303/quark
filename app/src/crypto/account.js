import { generateKeyPair } from "./kyber";
import { deriveKeys } from "./keys";
import { seal, open, labels } from "./aead";
import { toHex } from "./hex";

// Everything the server needs to create an account. The secret key is locked with the
// unlock key, so the server stores it without being able to read it.
export async function createAccount(username, password) {
  const { loginKey, unlockKey } = await deriveKeys(password, username);
  const { publicKey, secretKey } = generateKeyPair();
  const locked = await seal(unlockKey, secretKey, labels.secretKey(username));
  return {
    username,
    loginKey,
    publicKey: toHex(publicKey),
    lockedSk: locked.ct,
    skIv: locked.iv,
  };
}

// Opens the locked secret key from /login or /api/me (`me`). Throws if the unlock key
// is wrong (the GCM check fails).
export async function openAccount(unlockKey, me) {
  const secretKey = await open(unlockKey, me.skIv, me.lockedSk, labels.secretKey(me.username));
  return { username: me.username, secretKey, unlockKey };
}
