require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const { corsOptions } = require("./config/corsOptions");
const { sessionMiddleware } = require("./config/session");
const { rateLimiter } = require("./middleware/rateLimiter");
const credentials = require("./middleware/credentials");
const appRoute = require("./routes/app");
const authRoute = require("./routes/auth");
const apiRoute = require("./routes/api");

const PORT = process.env.PORT || 3500;
const isProduction = process.env.NODE_ENV === "production";
const app = express();

app.disable("x-powered-by");
// Behind a reverse proxy, set TRUST_PROXY (e.g. 1) so rate limits and secure cookies
// see the client's real IP and protocol.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));
app.use(rateLimiter);
// The default Content Security Policy only lets the page run this site's own scripts,
// which matters now that keys live in the page. Outside production, do not ask browsers
// to upgrade to HTTPS (Safari would then fail to load localhost).
app.use(helmet({ contentSecurityPolicy: { directives: isProduction ? {} : { upgradeInsecureRequests: null } } }));
app.use(credentials);
app.use(cors(corsOptions));
app.use(sessionMiddleware);
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// LOG EVENTS
app.use(require("./middleware/logger").logEvent);

app.use(authRoute);
app.use("/api", apiRoute);
app.use(express.static(path.join(__dirname, "public")));
app.use(appRoute);
app.use(require("./middleware/errorHandler"));

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
