// Express 4 ignores promises returned by route handlers, so an error thrown inside an
// async handler becomes an unhandled rejection and crashes Node. This wrapper passes
// such errors to Express's error handler instead.
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

module.exports = asyncHandler;
