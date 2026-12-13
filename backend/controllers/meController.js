const { pool } = require("../config/mySQL");

// What the browser needs to unlock its keys: the salt for deriving the unlock key and the
// locked secret key. The username is the stored spelling, which the browser uses in labels.
const toMe = (row) => ({
  username: row.username,
  salt: row.salt,
  lockedSk: row.locked_sk,
  skIv: row.sk_iv,
});

// GET /api/me: 401 (from verifyUser) means logged out. After a page reload the browser
// uses this to unlock its keys again with the password.
const handleMe = async (req, res) => {
  const [rows] = await pool.execute("SELECT username, salt, locked_sk, sk_iv FROM users WHERE id = ?", [
    req.session.user.id,
  ]);
  if (!rows.length) return res.sendStatus(401);
  return res.status(200).json(toMe(rows[0]));
};

module.exports = handleMe;
module.exports.toMe = toMe;
