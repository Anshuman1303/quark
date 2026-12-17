const crypto = require("node:crypto");
const bcrypt = require("bcrypt");
const { pool } = require("../config/mySQL");
const { isHex, isUsername, LENGTH } = require("./helper/validate");
const { toMe } = require("./meController");

// The browser sends the login key derived from the password. If it matches, the
// browser gets back its locked secret key, which only the password can open.
const handleLogin = async (req, res) => {
  const { username, loginKey } = req.body;
  if (!isUsername(username) || !isHex(loginKey, LENGTH.loginKey)) {
    return res.status(401).json({ msg: "incorrect username/password" });
  }

  const [rows] = await pool.execute(
    "SELECT id, username, login_hash, locked_sk, sk_iv FROM users WHERE username = ?",
    [username]
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(loginKey, user.login_hash))) {
    return res.status(401).json({ msg: "incorrect username/password" });
  }

  // A fresh session ID at login, so an ID planted before login is useless afterwards.
  await new Promise((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve())));
  req.session.user = { id: user.id, username: user.username };
  // The browser locks its saved unlock key with this, so it stays unlocked across reloads
  // and is locked out for good once the session ends.
  req.session.sessionKey = crypto.randomBytes(32).toString("hex");
  return res.status(200).json(toMe(user, req.session.sessionKey));
};

module.exports = handleLogin;
