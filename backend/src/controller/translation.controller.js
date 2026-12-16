
const { translateText } = require("../services/gemini.service");

// Supported languages
const SUPPORTED_LANGUAGES = [
  "English",
  "Hindi",
  "Bengali",
  "Tamil",
  "Telugu",
  "Marathi",
  "Gujarati",
  "Kannada",
  "Malayalam",
  "Punjabi",
  "Urdu",
  "French",
  "Spanish",
  "German",
  "Japanese",
  "Korean",
  "Chinese",
  "Arabic",
  "Portuguese",
  "Russian"
];

const translate = async (req, res) => {
  try {
    const { text, sourceLanguage, targetLanguage } = req.body;

    // Validate required fields
    if (!text || !sourceLanguage || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Text, source language and target language are required"
      });
    }

    // Validate text
    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid text"
      });
    }

    // Check supported languages
    if (
      !SUPPORTED_LANGUAGES.includes(sourceLanguage) ||
      !SUPPORTED_LANGUAGES.includes(targetLanguage)
    ) {
      return res.status(400).json({
        success: false,
        message: "Unsupported language selected",
        supportedLanguages: SUPPORTED_LANGUAGES
      });
    }

    // Prevent same-language translation
    if (sourceLanguage === targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Source and target languages cannot be the same"
      });
    }

    // Translate text
    const translatedText = await translateText(
      text.trim(),
      sourceLanguage,
      targetLanguage
    );

    return res.status(200).json({
      success: true,
      message: "Translation successful",
      data: {
        originalText: text,
        translatedText,
        sourceLanguage,
        targetLanguage
      }
    });

  } catch (error) {
    console.error("Translation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to translate text"
    });
  }
};

module.exports = { translate };