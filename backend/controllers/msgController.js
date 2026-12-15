const { pool } = require("../config/mySQL");
const { isHex, isHexUpTo, LENGTH } = require("./helper/validate");
const { findPeer, pairKey } = require("./helper/users");

// POST /api/msg: stores a message the browser has already encrypted. The server cannot
// read it. 409 if the conversation has not been created yet (POST /api/conv comes first).
const handleMsg = async (req, res) => {
  const { username, iv, ct } = req.body;
  if (!isHex(iv, LENGTH.iv) || !isHexUpTo(ct, LENGTH.maxMessage)) {
    return res.status(400).json({ msg: "invalid message" });
  }
  const peer = await findPeer(req, res, username);
  if (!peer) return;
  const me = req.session.user.id;

  const [conversations] = await pool.execute("SELECT 1 FROM friends WHERE pair_key = ?", [pairKey(me, peer.id)]);
  if (!conversations.length) {
    return res.status(409).json({ msg: "no conversation" });
  }

  const [result] = await pool.execute("INSERT INTO msgs (sender_id, receiver_id, ct, iv) VALUES (?, ?, ?, ?)", [
    me,
    peer.id,
    ct,
    iv,
  ]);
  const [rows] = await pool.execute("SELECT msg_timestamp FROM msgs WHERE msg_id = ?", [result.insertId]);
  return res.status(201).json({ id: result.insertId, time: rows[0].msg_timestamp });
};

module.exports = handleMsg;
