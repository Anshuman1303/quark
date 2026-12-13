const validator = require("validator");

// Crypto values arrive as lowercase hex strings (see app/src/crypto/hex.js).
const HEX = /^[0-9a-f]+$/;

// Exactly `length` hex characters.
const isHex = (value, length) => typeof value === "string" && value.length === length && HEX.test(value);

// A non-empty whole number of bytes, at most `max` hex characters.
const isHexUpTo = (value, max) =>
  typeof value === "string" && value.length > 0 && value.length <= max && value.length % 2 === 0 && HEX.test(value);

const isUsername = (value) =>
  typeof value === "string" &&
  validator.isLength(value, { min: 4, max: 50 }) &&
  validator.isAlphanumeric(value, "en-US", { ignore: "_" });

// Hex lengths of the values the browser sends.
const LENGTH = {
  salt: 32,
  loginKey: 64,
  publicKey: 2368,
  lockedSk: 4832,
  iv: 24,
  encapsulation: 2176,
  lockedSs: 96,
  maxMessage: 32032, // 4,000 characters of up to 4 UTF-8 bytes each, plus the 16-byte tag
};

module.exports = { isHex, isHexUpTo, isUsername, LENGTH };
