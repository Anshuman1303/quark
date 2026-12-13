const bcrypt = require("bcrypt");
const { pool } = require("../config/mySQL");
const { isHex, isUsername, LENGTH } = require("./helper/validate");
const { toMe } = require("./meController");

// Compared against when the username does not exist, so both cases take as long.
const DUMMY_HASH = bcrypt.hashSync("quark-no-such-user", 10);

// The browser sends the login key derived from the password. If it matches, the
// browser gets back its locked secret key, which only the password can open.
const handleLogin = async (req, res) => {
  const { username, loginKey } = req.body;
  if (!isUsername(username) || !isHex(loginKey, LENGTH.loginKey)) {
    return res.status(401).json({ msg: "incorrect username/password" });
  }

  const [rows] = await pool.execute(
    "SELECT id, username, login_hash, salt, locked_sk, sk_iv FROM users WHERE username = ?",
    [username]
  );
  const user = rows[0];
  const match = await bcrypt.compare(loginKey, user ? user.login_hash : DUMMY_HASH);
  if (!user || !match) {
    return res.status(401).json({ msg: "incorrect username/password" });
  }

  // A fresh session ID at login, so an ID planted before login is useless afterwards.
  await new Promise((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve())));
  req.session.user = { id: user.id, username: user.username };
  return res.status(200).json(toMe(user));
};

module.exports = handleLogin;
