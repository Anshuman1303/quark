const express = require("express");
const router = express.Router();
const asyncHandler = require("../middleware/asyncHandler");
const handleLogin = require("../controllers/loginController");
const handleRegister = require("../controllers/registerController");
const handleLogout = require("../controllers/logoutController");
const handleIsAuth = require("../controllers/isAuthController");

router.post("/login", asyncHandler(handleLogin));
router.post("/register", asyncHandler(handleRegister));
router.post("/logout", asyncHandler(handleLogout));
router.get("/isauth", asyncHandler(handleIsAuth));

module.exports = router;
