const handleLogout = async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy((err) => (err ? reject(err) : resolve())));
  return res.sendStatus(200);
};

module.exports = handleLogout;
