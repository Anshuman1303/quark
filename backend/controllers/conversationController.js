const { pool } = require("../config/mySQL");
const { isHex, LENGTH } = require("./helper/validate");
const { findUser, pairKey } = require("./helper/users");

// The key exchange happens in the browser (see app/src/crypto/conversation.js). The server
// only stores each side's locked copy of the shared secret and, until the receiver first
// opens the chat, the Kyber encapsulation addressed to them.

// Resolves the peer from a username, or sends the error response and returns null.
const findPeer = async (req, res, username) => {
  const peer = await findUser(username);
  if (!peer) {
    res.status(404).json({ msg: "user not found" });
    return null;
  }
  if (peer.id === req.session.user.id) {
    res.status(400).json({ msg: "cannot message yourself" });
    return null;
  }
  return peer;
};

// GET /api/conv/:username, from the logged-in user's point of view:
// - none:    no conversation yet; includes the peer's public key to start one
// - ready:   our locked copy of the shared secret
// - pending: the peer started it; includes the encapsulation for us to open
const handleGetConversation = async (req, res) => {
  const peer = await findPeer(req, res, req.params.username);
  if (!peer) return;
  const me = req.session.user.id;

  const [rows] = await pool.execute(
    "SELECT requester_id, accepted, encapsulation, requester_locked_ss, requester_iv, requestee_locked_ss, requestee_iv FROM friends WHERE pair_key = ?",
    [pairKey(me, peer.id)]
  );
  if (!rows.length) {
    return res.status(200).json({ state: "none", peer: { username: peer.username, publicKey: peer.public_key } });
  }
  const conv = rows[0];
  if (conv.requester_id === me) {
    return res
      .status(200)
      .json({ state: "ready", peer: { username: peer.username }, lockedSs: conv.requester_locked_ss, iv: conv.requester_iv });
  }
  if (conv.accepted) {
    return res
      .status(200)
      .json({ state: "ready", peer: { username: peer.username }, lockedSs: conv.requestee_locked_ss, iv: conv.requestee_iv });
  }
  return res.status(200).json({ state: "pending", peer: { username: peer.username }, encapsulation: conv.encapsulation });
};

// POST /api/conv: the first message to a peer creates the conversation.
// 409 if one already exists (e.g. the peer started one at the same moment).
const handleCreateConversation = async (req, res) => {
  const { username, encapsulation, lockedSs, iv } = req.body;
  if (!isHex(encapsulation, LENGTH.encapsulation) || !isHex(lockedSs, LENGTH.lockedSs) || !isHex(iv, LENGTH.iv)) {
    return res.status(400).json({ msg: "invalid keys" });
  }
  const peer = await findPeer(req, res, username);
  if (!peer) return;
  const me = req.session.user.id;

  try {
    await pool.execute(
      "INSERT INTO friends (pair_key, requester_id, requestee_id, encapsulation, requester_locked_ss, requester_iv) VALUES (?, ?, ?, ?, ?, ?)",
      [pairKey(me, peer.id), me, peer.id, encapsulation, lockedSs, iv]
    );
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ msg: "conversation already exists" });
    throw err;
  }
  return res.sendStatus(201);
};

// POST /api/conv/accept: the receiver stores their own locked copy; the encapsulation is
// no longer needed. 409 if there is nothing pending (e.g. another tab accepted first).
const handleAcceptConversation = async (req, res) => {
  const { username, lockedSs, iv } = req.body;
  if (!isHex(lockedSs, LENGTH.lockedSs) || !isHex(iv, LENGTH.iv)) {
    return res.status(400).json({ msg: "invalid keys" });
  }
  const peer = await findPeer(req, res, username);
  if (!peer) return;
  const me = req.session.user.id;

  const [result] = await pool.execute(
    "UPDATE friends SET accepted = 1, requestee_locked_ss = ?, requestee_iv = ?, encapsulation = NULL WHERE pair_key = ? AND requestee_id = ? AND accepted = 0",
    [lockedSs, iv, pairKey(me, peer.id), me]
  );
  if (!result.affectedRows) return res.status(409).json({ msg: "nothing to accept" });
  return res.sendStatus(200);
};

module.exports = { handleGetConversation, handleCreateConversation, handleAcceptConversation };
