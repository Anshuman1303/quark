const express = require("express");
const router = express.Router();
const path = require("path");

// Every other GET serves the React app, which handles its own routes.
router.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

module.exports = router;
