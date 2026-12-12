import { KeyGen768, Encrypt768, Decrypt768 } from "crystals-kyber";

// Thin wrappers around crystals-kyber (Kyber-768). The library takes and returns
// plain arrays and Buffers; everything here uses Uint8Array instead.

export function generateKeyPair() {
  const [publicKey, secretKey] = KeyGen768();
  return { publicKey: Uint8Array.from(publicKey), secretKey: Uint8Array.from(secretKey) };
}

// Creates a fresh shared secret that only the owner of publicKey can recover.
export function encapsulate(publicKey) {
  const [encapsulation, sharedSecret] = Encrypt768(Array.from(publicKey));
  return { encapsulation: Uint8Array.from(encapsulation), sharedSecret: Uint8Array.from(sharedSecret) };
}

// Recovers the shared secret. Note: wrong input does not throw, it silently yields a
// different secret; the GCM check on the first message decrypted with it catches that.
export function decapsulate(encapsulation, secretKey) {
  return Uint8Array.from(Decrypt768(Array.from(encapsulation), Array.from(secretKey)));
}
