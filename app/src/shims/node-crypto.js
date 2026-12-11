// Stands in for Node's "crypto" module in the browser build (see craco.config.js).
// crystals-kyber only uses require("crypto").webcrypto.getRandomValues.
module.exports = { webcrypto: window.crypto };
