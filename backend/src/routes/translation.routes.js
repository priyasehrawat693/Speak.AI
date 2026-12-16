const express = require("express");
const router = express.Router();

const translationController = require("../controller/translation.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/", authMiddleware, translationController.translate);


module.exports = router;