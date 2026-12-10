const { logError } = require("./logger");

// Last middleware: anything passed to next(err) ends up here.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  logError(err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ msg: "server error" });
};

module.exports = errorHandler;
