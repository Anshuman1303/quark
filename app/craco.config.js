const path = require("path");
const webpack = require("webpack");

// crystals-kyber is written for Node. It needs three things webpack 5 no longer
// provides in the browser: require("crypto").webcrypto, the Buffer global and fs.
module.exports = {
  webpack: {
    alias: {
      // Hand the library the browser's own WebCrypto.
      crypto: path.resolve(__dirname, "src/shims/node-crypto.js"),
    },
    configure: (config) => {
      // fs is only used by the library's test helpers, which the app never calls.
      config.resolve.fallback = { ...config.resolve.fallback, fs: false };
      config.plugins.push(new webpack.ProvidePlugin({ Buffer: ["buffer", "Buffer"] }));
      return config;
    },
  },
};
