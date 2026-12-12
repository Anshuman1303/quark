import { encapsulate, decapsulate } from "./kyber";
import { conversationKey } from "./keys";
import { seal, open, labels } from "./aead";
import { toHex, fromHex } from "./hex";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// `keys` is what unlockAccount returned: { username, secretKey, unlockKey }.

// First message to `peer`: create a shared secret only the peer can recover, and keep
// our own copy locked with our unlock key.
export async function startConversation(keys, peer, peerPublicKeyHex) {
  const { encapsulation, sharedSecret } = encapsulate(fromHex(peerPublicKeyHex));
  const locked = await seal(keys.unlockKey, sharedSecret, labels.sharedSecret(keys.username, peer));
  return {
    encapsulation: toHex(encapsulation),
    lockedSs: locked.ct,
    iv: locked.iv,
    key: await conversationKey(sharedSecret, keys.username, peer),
  };
}

// `peer` started the conversation: recover the shared secret from their encapsulation
// and lock our own copy of it.
export async function acceptConversation(keys, peer, encapsulationHex) {
  const sharedSecret = decapsulate(fromHex(encapsulationHex), keys.secretKey);
  const locked = await seal(keys.unlockKey, sharedSecret, labels.sharedSecret(keys.username, peer));
  return {
    lockedSs: locked.ct,
    iv: locked.iv,
    key: await conversationKey(sharedSecret, keys.username, peer),
  };
}

// A conversation we already have a locked copy of.
export async function openConversation(keys, peer, lockedSsHex, ivHex) {
  const sharedSecret = await open(keys.unlockKey, ivHex, lockedSsHex, labels.sharedSecret(keys.username, peer));
  return conversationKey(sharedSecret, keys.username, peer);
}

export function encryptMessage(key, text, sender, receiver) {
  return seal(key, encoder.encode(text), labels.message(sender, receiver));
}

// Throws if the message cannot be decrypted.
export async function decryptMessage(key, ivHex, ctHex, sender, receiver) {
  return decoder.decode(await open(key, ivHex, ctHex, labels.message(sender, receiver)));
}
