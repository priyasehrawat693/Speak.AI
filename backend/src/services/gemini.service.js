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

// Translation function
async function translateText(text, sourceLanguage, targetLanguage) {
  console.log("Sending translation request to Gemini...");

  const prompt = `
  Translate the following text from ${sourceLanguage} to ${targetLanguage}.

  Instructions:
  - Preserve the original meaning.
  - Use natural and grammatically correct language.
  - Maintain the original tone.
  - Do not summarize or add explanations.
  - Return only the translated text.

  Text: ${text}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  console.log("Translation received");

  return response.text;
}


module.exports = {
  generateContent,
  transcribeAudio,
  translateText
};