const express = require("express");
const router = express.Router();
const verifyUser = require("../middleware/verifyUser");
const asyncHandler = require("../middleware/asyncHandler");
const handleMsg = require("../controllers/msgController");
const handleGetFriends = require("../controllers/getFriendsController");
const handleGetMsg = require("../controllers/getMsgController");
const handleMe = require("../controllers/meController");
const {
  handleGetConversation,
  handleCreateConversation,
  handleAcceptConversation,
} = require("../controllers/conversationController");

router.get("/me", verifyUser, asyncHandler(handleMe));
router.get("/conv/:username", verifyUser, asyncHandler(handleGetConversation));
router.post("/conv", verifyUser, asyncHandler(handleCreateConversation));
router.post("/conv/accept", verifyUser, asyncHandler(handleAcceptConversation));
router.post("/msg", verifyUser, asyncHandler(handleMsg));
router.post("/getmsgs", verifyUser, asyncHandler(handleGetMsg));
router.get("/getfrnds", verifyUser, asyncHandler(handleGetFriends));

module.exports = router;
