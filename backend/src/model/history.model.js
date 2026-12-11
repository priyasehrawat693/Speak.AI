const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true
    },

    type: {
      type: String,
      enum: ["speech", "generated"],
      required: true
    },

    title: {
      type: String,
      default: "Untitled"
    },

    inputText: {
      type: String,
      default: ""
    },

    outputText: {
      type: String,
      required: true
    },

    format: {
      type: String,
      default: ""
    },

    tone: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const historyModel = mongoose.model("history", historySchema);

module.exports = historyModel;