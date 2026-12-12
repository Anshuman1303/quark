/* global globalThis */

// The browser's WebCrypto (also present in Node, where the tests run).
// Looked up on each call rather than at import time so tests can install it first.
export function getCrypto() {
  return globalThis.crypto;
}

export function randomBytes(length) {
  return getCrypto().getRandomValues(new Uint8Array(length));
}
