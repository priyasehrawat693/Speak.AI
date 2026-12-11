const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            timeout:  120000
        }
});

// const response = await ai.models.generateContent({
//   model: 'gemini-flash-latest',
//   contents: 'Explain how AI works in a few words',
// });


module.exports=ai;

