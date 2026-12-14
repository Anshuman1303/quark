import axios from "./axios";
import { startConversation, acceptConversation, openConversation } from "../crypto/conversation";

// `keys` comes from KeyContext. Opened conversation keys are cached in keys.conversations
// so each conversation is unlocked only once per session.
// Usernames are case-insensitive, so the cache uses the lowercase name.
const MAX_ATTEMPTS = 3;

// Returns { peer, key } with the peer's stored username. key is null while no
// conversation exists yet (then publicKey is included for starting one).
// If the peer started the conversation, this accepts it.
export async function loadConversation(keys, username, attempt = 1) {
  const cached = keys.conversations.get(username.toLowerCase());
  if (cached) return cached;

  const { data } = await axios.get(`/api/conv/${encodeURIComponent(username)}`);
  const peer = data.peer.username;
  if (data.state === "none") {
    return { peer, publicKey: data.peer.publicKey, key: null };
  }

  let key;
  if (data.state === "ready") {
    key = await openConversation(keys, peer, data.lockedSs, data.iv);
  } else {
    const accepted = await acceptConversation(keys, peer, data.encapsulation);
    try {
      await axios.post("/api/conv/accept", { username: peer, lockedSs: accepted.lockedSs, iv: accepted.iv });
    } catch (err) {
      // Someone else (e.g. another tab) accepted first: use their stored copy instead.
      if (err.response?.status === 409 && attempt < MAX_ATTEMPTS) return loadConversation(keys, username, attempt + 1);
      throw err;
    }
    key = accepted.key;
  }

  const conversation = { peer, key };
  keys.conversations.set(username.toLowerCase(), conversation);
  return conversation;
}

// Before sending: makes sure a conversation exists, creating it on the first message.
export async function ensureConversation(keys, username, attempt = 1) {
  const conversation = await loadConversation(keys, username);
  if (conversation.key) return conversation;

  const started = await startConversation(keys, conversation.peer, conversation.publicKey);
  try {
    await axios.post("/api/conv", {
      username: conversation.peer,
      encapsulation: started.encapsulation,
      lockedSs: started.lockedSs,
      iv: started.iv,
    });
  } catch (err) {
    // The peer started one at the same moment: use theirs.
    if (err.response?.status === 409 && attempt < MAX_ATTEMPTS) return ensureConversation(keys, username, attempt + 1);
    throw err;
  }

  const ready = { peer: conversation.peer, key: started.key };
  keys.conversations.set(username.toLowerCase(), ready);
  return ready;
}
