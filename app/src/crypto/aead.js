import { getCrypto, randomBytes } from "./webcrypto";
import { toHex, fromHex } from "./hex";

const encoder = new TextEncoder();

// Labels (AAD) tie each ciphertext to where it belongs. Decryption fails if the server
// hands a blob back for a different user or conversation.
export const labels = {
  secretKey: (me) => `quark:sk:v1:${me}`,
  sharedSecret: (me, peer) => `quark:conv:v1:${me}:${peer}`,
  message: (sender, receiver) => `quark:msg:v1:${sender}:${receiver}`,
};

// AES-256-GCM with a fresh random 12-byte IV. Returns hex, ready to send.
export async function seal(key, plaintext, label) {
  const iv = randomBytes(12);
  const ct = await getCrypto().subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(label) },
    key,
    plaintext
  );
  return { iv: toHex(iv), ct: toHex(new Uint8Array(ct)) };
}

// Throws if the key or label is wrong or the data was changed.
export async function open(key, ivHex, ctHex, label) {
  const plaintext = await getCrypto().subtle.decrypt(
    { name: "AES-GCM", iv: fromHex(ivHex), additionalData: encoder.encode(label) },
    key,
    fromHex(ctHex)
  );
  return new Uint8Array(plaintext);
}
