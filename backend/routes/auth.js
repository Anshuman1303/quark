const express = require("express");
const router = express.Router();
const asyncHandler = require("../middleware/asyncHandler");
const handlePrelogin = require("../controllers/preloginController");
const handleLogin = require("../controllers/loginController");
const handleRegister = require("../controllers/registerController");
const handleLogout = require("../controllers/logoutController");

router.post("/prelogin", asyncHandler(handlePrelogin));
router.post("/login", asyncHandler(handleLogin));
router.post("/register", asyncHandler(handleRegister));
router.post("/logout", asyncHandler(handleLogout));

module.exports = router;
