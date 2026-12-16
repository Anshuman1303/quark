const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const { pool } = require("./mySQL");

const SESSION_COOKIE = "quark.sid";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

if (!process.env.secret) {
  throw new Error("Set `secret` in backend/.env (see .env.example)");
}

// Sessions hold only { id, username }: no password and no keys, so storing them in
// MySQL is safe. The store creates its `sessions` table and removes expired rows itself.
const sessionMiddleware = session({
  name: SESSION_COOKIE,
  secret: process.env.secret,
  store: new MySQLStore({ expiration: SEVEN_DAYS }, pool),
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
