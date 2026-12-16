const express = require("express");
const router = express.Router();
const asyncHandler = require("../middleware/asyncHandler");
const { authLimiter } = require("../middleware/rateLimiter");
const handlePrelogin = require("../controllers/preloginController");
const handleLogin = require("../controllers/loginController");
const handleRegister = require("../controllers/registerController");
const handleLogout = require("../controllers/logoutController");

router.post("/prelogin", authLimiter, asyncHandler(handlePrelogin));
router.post("/login", authLimiter, asyncHandler(handleLogin));
router.post("/register", authLimiter, asyncHandler(handleRegister));
router.post("/logout", asyncHandler(handleLogout));

module.exports = router;
