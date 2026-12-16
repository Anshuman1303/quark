const { SESSION_COOKIE } = require("../config/session");

const handleLogout = async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy((err) => (err ? reject(err) : resolve())));
  res.clearCookie(SESSION_COOKIE);
  return res.sendStatus(200);
};

module.exports = handleLogout;
