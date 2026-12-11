const express = require("express");
const router = express.Router();

const historyController = require("../controller/history.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/", authMiddleware, historyController.saveHistory);
router.get("/", authMiddleware, historyController.getHistory);
router.put("/:id", authMiddleware, historyController.updateHistory);
router.delete("/:id", authMiddleware, historyController.deleteHistory);

module.exports = router;