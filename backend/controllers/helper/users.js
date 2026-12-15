const { pool } = require("../../config/mySQL");
const { isUsername } = require("./validate");

// The user with this username (any letter case), or null.
const findUser = async (username) => {
  if (!isUsername(username)) return null;
  const [rows] = await pool.execute("SELECT id, username, public_key FROM users WHERE username = ?", [username]);
  return rows[0] || null;
};

// The other user in a conversation with the logged-in user. Sends the error response
// and returns null if there is no such user or it is the logged-in user themselves.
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

// Same for both orders, so a pair of users can only have one conversation (friends.pair_key).
const pairKey = (idA, idB) => `${Math.min(idA, idB)}-${Math.max(idA, idB)}`;

module.exports = { findUser, findPeer, pairKey };
