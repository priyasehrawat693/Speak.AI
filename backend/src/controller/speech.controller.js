
const { transcribeAudio } = require("../services/gemini.service");

async function transcribeSpeech(req, res) {
    try {
        // 1. Check whether audio file exists
        if (!req.file) {
            return res.status(400).json({
                message: "Audio file is required"
            });
        }

        // 2. Extract audio data and MIME type
        const audioData = req.file.buffer;
        const mimeType = req.file.mimetype;

        // 3. Get selected language from frontend
        const language = req.body.language || "English";

        // 4. Send audio to Gemini for transcription
        const transcript = await transcribeAudio(
            audioData,
            mimeType,
            language
        );

        // 5. Send transcript back to frontend
        return res.status(200).json({
            success: true,
            message: "Audio transcribed successfully",
            transcript: transcript
        });

    } catch (error) {
        console.error("Speech transcription error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to transcribe audio",
            error: error.message
        });
    }
}

module.exports = { transcribeSpeech };
