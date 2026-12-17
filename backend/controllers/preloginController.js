const { pool } = require("../config/mySQL");
const { isUsername } = require("./helper/validate");

// Step one of logging in: the browser needs the user's salt to derive the login key.
// Usernames are not secret (registering or starting a chat already shows whether one
// exists), so an unknown username simply fails here.
const handlePrelogin = async (req, res) => {
  const { username } = req.body;
  if (isUsername(username)) {
    const [rows] = await pool.execute("SELECT salt FROM users WHERE username = ?", [username]);
    if (rows.length) return res.status(200).json({ salt: rows[0].salt });
  }
  return res.status(401).json({ msg: "incorrect username/password" });
};

module.exports = handlePrelogin;
