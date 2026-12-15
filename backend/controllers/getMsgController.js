const { pool } = require("../config/mySQL");
const { findPeer } = require("./helper/users");

// POST /api/getmsgs { username, afterId }: the encrypted messages between the logged-in
// user and `username` with an id above afterId, oldest first. The browser polls with the
// highest id it has seen; ids never repeat, so no message is skipped or shown twice.
const handleGetMsg = async (req, res) => {
  const peer = await findPeer(req, res, req.body.username);
  if (!peer) return;
  const me = req.session.user.id;
  const afterId = Number.isInteger(req.body.afterId) && req.body.afterId > 0 ? req.body.afterId : 0;

  const [rows] = await pool.execute(
    `SELECT msg_id, msg_timestamp, sender_id, ct, iv FROM msgs
     WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)) AND msg_id > ?
     ORDER BY msg_id`,
    [me, peer.id, peer.id, me, afterId]
  );
  const msgs = rows.map((row) => ({
    id: row.msg_id,
    time: row.msg_timestamp,
    sent: row.sender_id === me,
    iv: row.iv,
    ct: row.ct,
  }));
  return res.status(200).json({ msgs });
};

module.exports = handleGetMsg;
