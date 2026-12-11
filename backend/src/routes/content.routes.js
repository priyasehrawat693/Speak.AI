const express = require("express");
const router = express.Router();

const contentController = require("../controller/content.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/generate", authMiddleware, contentController.generate);

router.post("/regenerate", authMiddleware, contentController.regenerate);

router.post("/polish-transcript", authMiddleware, contentController.polishTranscript);

module.exports = router;