// Origins allowed to call the API, as browsers send them: scheme, host and port, no
// trailing slash. Browsers send an Origin header on same-origin POSTs too, so the
// site's own origin must be listed. Requests without an Origin header are allowed.
const whitelist = (process.env.ALLOWED_ORIGINS || "http://localhost:3500,http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || whitelist.includes(origin)) {
      callback(null, true);
    } else {
      callback(Object.assign(new Error(`origin not allowed: ${origin}`), { status: 403, expose: true }));
    }
  },
  optionsSuccessStatus: 200,
};

module.exports = { corsOptions, whitelist };
