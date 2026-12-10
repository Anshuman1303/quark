const { format } = require("date-fns");
const { v4: uuid } = require("uuid");
const fs = require("fs");
const path = require("path");

// The log files are gitignored, so on a fresh clone the folder does not exist yet.
const logDir = path.join(__dirname, "..", "logs");
fs.mkdirSync(logDir, { recursive: true });

// File and line of whoever called logError (stack: Error, callerLocation, logError, caller).
function callerLocation() {
  const line = new Error().stack.split("\n")[3] || "";
  const match = /\((.*):(\d+):(\d+)\)$/.exec(line);
  return match ? `${match[1]}:${match[2]}:${match[3]}` : line.trim();
}

// Logging must never take the server down, so write errors are reported and swallowed.
const log = async (fileName, ...msg) => {
  try {
    await fs.promises.appendFile(
      path.join(logDir, `${fileName}.log`),
      `${format(new Date(), "dd-MM-yyyy\tHH:mm:ss")}\t|\t${uuid()}\t|\t${msg.join("\t|\t")}\n`
    );
  } catch (err) {
    console.error("could not write log:", err);
  }
};

const logEvent = (req, res, next) => {
  log("event", req.method, req.path);
  next();
};

const logError = (error) => {
  const text = error?.stack ? error.stack.replace(/\n\s*/g, " <- ") : String(error);
  log("error", text, callerLocation());
};

module.exports = { logEvent, logError, log };
