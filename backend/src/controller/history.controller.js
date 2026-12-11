const historyModel = require("../model/history.model");

// 1. Save history
async function saveHistory(req, res) {
  try {
    const { type, title, inputText, outputText, format, tone } = req.body;

    const history = await historyModel.create({
      user: req.user.id,
      type,
      title,
      inputText,
      outputText,
      format,
      tone
    });

    res.status(201).json({
      message: "History saved successfully",
      history
    });

  } catch (error) {
    res.status(500).json({ message: "Error saving history" });
  }
}

// 2. Get all history
async function getHistory(req, res) {
  try {
    const history = await historyModel.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({ history });

  } catch (error) {
    res.status(500).json({ message: "Error fetching history" });
  }
}

// 3. Update history
async function updateHistory(req, res) {
  try {
    const { title, outputText } = req.body;

    const history = await historyModel.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { title, outputText },
      { new: true, runValidators: true }
    );

    if (!history) {
      return res.status(404).json({ message: "History not found" });
    }

    res.status(200).json({
      message: "History updated successfully",
      history
    });

  } catch (error) {
    res.status(500).json({ message: "Error updating history" });
  }
}

// 4. Delete history
async function deleteHistory(req, res) {
  try {
    const history = await historyModel.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!history) {
      return res.status(404).json({ message: "History not found" });
    }

    res.status(200).json({ message: "History deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: "Error deleting history" });
  }
}

module.exports = {
  saveHistory,
  getHistory,
  updateHistory,
  deleteHistory
};