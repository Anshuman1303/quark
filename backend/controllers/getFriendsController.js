const { pool } = require("../config/mySQL");

// GET /api/getfrnds: usernames the logged-in user has exchanged messages with, most
// recent conversation first.
const handleGetFriends = async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT users.username, MAX(latest.msg_timestamp) AS msg_timestamp
     FROM (
       SELECT receiver_id AS peer_id, MAX(msg_timestamp) AS msg_timestamp FROM msgs WHERE sender_id = :id GROUP BY receiver_id
       UNION
       SELECT sender_id AS peer_id, MAX(msg_timestamp) AS msg_timestamp FROM msgs WHERE receiver_id = :id GROUP BY sender_id
     ) AS latest
     INNER JOIN users ON users.id = latest.peer_id
     GROUP BY latest.peer_id, users.username
     ORDER BY msg_timestamp DESC`,
    { id: req.session.user.id }
  );
  return res.status(200).json({ friends: rows.map((row) => row.username) });
};

module.exports = handleGetFriends;
