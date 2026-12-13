const crypto = require("node:crypto");
const { pool } = require("../config/mySQL");
const { isUsername } = require("./helper/validate");

// Step one of logging in: the browser needs the user's salt to derive the login key.
// Unknown usernames get a random salt; the login then fails at /login as usual.
const handlePrelogin = async (req, res) => {
  const { username } = req.body;
  if (isUsername(username)) {
    const [rows] = await pool.execute("SELECT salt FROM users WHERE username = ?", [username]);
    if (rows.length) return res.status(200).json({ salt: rows[0].salt });
  }
  return res.status(200).json({ salt: crypto.randomBytes(16).toString("hex") });
};

module.exports = handlePrelogin;
