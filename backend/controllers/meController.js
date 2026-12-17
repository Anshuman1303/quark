const { pool } = require("../config/mySQL");

// What the browser needs to unlock its keys: the locked secret key, and the session key
// that opens the unlock key it saved at login. The username is the stored spelling,
// which the browser uses in labels.
const toMe = (row, sessionKey) => ({
  username: row.username,
  lockedSk: row.locked_sk,
  skIv: row.sk_iv,
  sessionKey,
});

// GET /api/me: 401 (from verifyUser) means logged out. After a page reload the browser
// uses this to open its saved unlock key with the session key, without the password.
const handleMe = async (req, res) => {
  const [rows] = await pool.execute("SELECT username, locked_sk, sk_iv FROM users WHERE id = ?", [
    req.session.user.id,
  ]);
  if (!rows.length) return res.sendStatus(401);
  // Keep the session key out of the browser's disk cache, where it would outlive the session.
  res.set("Cache-Control", "no-store");
  return res.status(200).json(toMe(rows[0], req.session.sessionKey));
};

module.exports = handleMe;
module.exports.toMe = toMe;
