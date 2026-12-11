const { generateContent } = require("../services/gemini.service");

const allowedFormats= ["email","notes","article","summary","application","letter","notice","essay","report","blog",
  "speech","presentation","assignment","paragraph","story","cover-letter","resume","meeting-minutes",
  "social-media-post","linkedin-post","project-proposal","formal-request","complaint-letter","invitation",
  "press-release","study-guide","question-answer","to-do-list","business-proposal","product-description"
];

const allowedTones = ["professional","casual","creative","formal","friendly","confident","persuasive","informative",
  "academic","conversational","motivational","humorous","polite","concise","detailed"
];

// 1. Generate content
async function generate(req, res) {
  try {
    const { inputText, format, tone } = req.body;

    // Validate input
    if (!inputText || !inputText.trim()) {
      return res.status(400).json({
        message: "Input text is required"
      });
    }

    if (inputText.length > 5000) {
      return res.status(400).json({
        message: "Input text cannot exceed 5000 characters"
      });
    }

    if (!allowedFormats.includes(format)) {
      return res.status(400).json({
        message: "Invalid content format"
      });
    }

    if (!allowedTones.includes(tone)) {
      return res.status(400).json({
        message: "Invalid tone"
      });
    }

    const prompt = `
      Convert the following input into ${format}.
      Use a ${tone} tone.
      Keep the meaning of the original input.

      Input:
      ${inputText}
    `;

    const result = await generateContent(prompt);

    return res.status(200).json({
      message: "Content generated successfully",
      result
    });

  } catch (error) {
    console.error("Generate error:", error);

    return res.status(500).json({
      message: "Error generating content"
    });
  }
}


// 2. Regenerate content
async function regenerate(req, res) {
  try {
    const { inputText, format, tone, previousOutput } = req.body;

    if (!inputText || !inputText.trim()) {
      return res.status(400).json({
        message: "Input text is required"
      });
    }

    if (!allowedFormats.includes(format)) {
      return res.status(400).json({
        message: "Invalid content format"
      });
    }

    if (!allowedTones.includes(tone)) {
      return res.status(400).json({
        message: "Invalid tone"
      });
    }

    if (!previousOutput || !previousOutput.trim()) {
      return res.status(400).json({
        message: "Previous output is required"
      });
    }

    const prompt = `
      Generate a new and different version of the content below.

      Original input:
      ${inputText}

      Required format: ${format}
      Required tone: ${tone}

      Previous generated version:
      ${previousOutput}

      Instructions:
      - Create a fresh version.
      - Do not simply repeat the previous output.
      - Preserve the original meaning.
      - Follow the requested format and tone.
      - Make it better and more effective then the previous one
    `;

    const result = await generateContent(prompt);

    return res.status(200).json({
      message: "New version generated successfully",
      result
    });

  } catch (error) {
    console.error("Regenerate error:", error);

    return res.status(500).json({
      message: "Error regenerating content"
    });
  }
}


// 3. Polish speech transcript
async function polishTranscript(req, res) {
  try {
    const { transcript } = req.body;

    if (!transcript || !transcript.trim()) {
      return res.status(400).json({
        message: "Transcript is required"
      });
    }

    if (transcript.length > 5000) {
      return res.status(400).json({
        message: "Transcript cannot exceed 5000 characters"
      });
    }

    const prompt = `
      Improve the following speech transcript.

      Instructions:
      - Add correct punctuation.
      - Fix grammar and sentence structure where needed.
      - Arrange the text into readable paragraphs.
      - Correct obvious transcription mistakes when the intended words are clear.
      - Preserve the original meaning and language.
      - Do not add new information.
      - Return only the polished transcript.

      Transcript:
      ${transcript}
    `;

    const result = await generateContent(prompt);

    return res.status(200).json({
      message: "Transcript polished successfully",
      result
    });

  } catch (error) {
    console.error("Polish transcript error:", error);

    return res.status(500).json({
      message: "Error polishing transcript"
    });
  }
}


module.exports = {
  generate,
  regenerate,
  polishTranscript
};