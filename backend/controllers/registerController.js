const bcrypt = require("bcrypt");
const { pool } = require("../config/mySQL");
const { isHex, isUsername, LENGTH } = require("./helper/validate");

// The browser creates the account (see app/src/crypto/account.js) and sends only data the
// server cannot use to read anything: a salt, the login key, the public key and the
// secret key locked with a key that never leaves the browser.
// Password rules are enforced in the browser, since the password never reaches the server.
const handleRegister = async (req, res) => {
  const { username, salt, loginKey, publicKey, lockedSk, skIv } = req.body;
  if (!isUsername(username)) {
    return res.status(400).json({ msg: "invalid username" });
  }
  if (
    !isHex(salt, LENGTH.salt) ||
    !isHex(loginKey, LENGTH.loginKey) ||
    !isHex(publicKey, LENGTH.publicKey) ||
    !isHex(lockedSk, LENGTH.lockedSk) ||
    !isHex(skIv, LENGTH.iv)
  ) {
    return res.status(400).json({ msg: "invalid keys" });
  }

  const loginHash = await bcrypt.hash(loginKey, 10);
  try {
    await pool.execute(
      "INSERT INTO users (username, salt, login_hash, public_key, locked_sk, sk_iv) VALUES (?, ?, ?, ?, ?, ?)",
      [username, salt, loginHash, publicKey, lockedSk, skIv]
    );
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ msg: "username unavailable" });
    }
    throw err;
  }
  return res.status(201).json({ msg: "user registered" });
};

module.exports = handleRegister;
