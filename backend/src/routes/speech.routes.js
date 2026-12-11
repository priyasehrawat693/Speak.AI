
const express = require("express");
const router = express.Router();

const speechController = require("../controller/speech.controller");
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

router.post("/transcribe-speech",authMiddleware,upload.single("audio"),speechController.transcribeSpeech);

module.exports = router;
