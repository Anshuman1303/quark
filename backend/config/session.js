const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const { pool } = require("./mySQL");

const SESSION_COOKIE = "quark.sid";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

if (!process.env.secret) {
  throw new Error("Set `secret` in backend/.env (see .env.example)");
}

// Sessions hold { id, username } and the session key: no password and no message keys.
// The session key only opens the copy of the unlock key that the browser keeps, which
// never reaches the server, so storing sessions in MySQL is safe. The store creates its
// `sessions` table when the server starts.
const sessionMiddleware = session({
  name: SESSION_COOKIE,
  secret: process.env.secret,
  // No timed cleanup of expired rows: a failed cleanup query stops the whole server, and
  // the store already refuses expired sessions when it reads them.
  store: new MySQLStore({ expiration: SEVEN_DAYS, clearExpired: false }, pool),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    // Production must be served over HTTPS, or the browser will not send the cookie.
    secure: process.env.NODE_ENV === "production",
    maxAge: SEVEN_DAYS,
  },
});

module.exports = { sessionMiddleware, SESSION_COOKIE };
