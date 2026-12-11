const ai = require("../config/gemini");

async function generateContent(prompt) {
  console.log("Sending request to Gemini...");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    // config: {
    //   maxOutputTokens: 150
    // }
  });

  console.log("Gemini response received");

  return response.text;
}



async function transcribeAudio(audioData, mimeType, language) {
  console.log("Sending audio to Gemini...");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioData.toString("base64")
            }
          },
          {
            text: `Transcribe this audio accurately in ${language}. 
Return only the spoken words with proper punctuation. Do not summarize or translate.`
          }
        ]
      }
    ]
  });

  console.log("Audio transcription received");

  return response.text;
}



module.exports = { generateContent,transcribeAudio };