const { pool } = require("../../config/mySQL");
const { isUsername } = require("./validate");

// The user with this username (any letter case), or null.
const findUser = async (username) => {
  if (!isUsername(username)) return null;
  const [rows] = await pool.execute("SELECT id, username, public_key FROM users WHERE username = ?", [username]);
  return rows[0] || null;
};

// Same for both orders, so a pair of users can only have one conversation (friends.pair_key).
const pairKey = (idA, idB) => `${Math.min(idA, idB)}-${Math.max(idA, idB)}`;

module.exports = { findUser, pairKey };
