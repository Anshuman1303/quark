const { logError } = require("./logger");

// Last middleware: anything passed to next(err) ends up here. Client errors that carry a
// status (bad JSON, body too large, disallowed origin) keep it; anything else is a 500.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) logError(err);
  if (res.headersSent) return next(err);
  return res.status(status).json({ msg: status < 500 && err.expose ? err.message : "server error" });
};

module.exports = errorHandler;
