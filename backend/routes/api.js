const express = require("express");
const router = express.Router();
const verifyUser = require("../middleware/verifyUser");
const asyncHandler = require("../middleware/asyncHandler");
const handleMsg = require("../controllers/msgController");
const handleGetFriends = require("../controllers/getFriendsController");
const handleGetMsg = require("../controllers/getMsgController");
const handleMe = require("../controllers/meController");

router.get("/me", verifyUser, asyncHandler(handleMe));
router.post("/msg", verifyUser, asyncHandler(handleMsg));
router.post("/getmsgs", verifyUser, asyncHandler(handleGetMsg));
router.get("/getfrnds", verifyUser, asyncHandler(handleGetFriends));

module.exports = router;
