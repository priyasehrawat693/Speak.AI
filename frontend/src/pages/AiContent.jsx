
import { useState, useRef, useEffect } from "react";
import api from "../services/api";

function AIContent() {
  const [inputText, setInputText] = useState("");
  const [format, setFormat] = useState("email");
  const [tone, setTone] = useState("professional");

  const [generatedContent, setGeneratedContent] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const baseTextRef = useRef("");
  const finalSpeechRef = useRef("");

  // Keep input text updated
  const handleInputChange = (e) => {
    setInputText(e.target.value);
  };

  // Start / Stop Voice Input
  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    try {
      setError("");

      const recognition = new SpeechRecognition();

      recognition.lang = "en-IN";
      recognition.continuous = true;
      recognition.interimResults = true;

      baseTextRef.current = inputText;
      finalSpeechRef.current = "";

      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0].transcript;

          if (result.isFinal) {
            finalText += text + " ";
          } else {
            interimText += text;
          }
        }

        finalSpeechRef.current = finalText;

        const updatedText =
          baseTextRef.current +
          (baseTextRef.current ? " " : "") +
          finalText +
          interimText;

        setInputText(updatedText);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);

        if (event.error === "not-allowed") {
          setError("Please allow microphone permission.");
        } else if (event.error === "network") {
          setError("Speech recognition network error. Please check your browser or internet connection.");
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setError("Voice input failed. Please try again.");
        }
      };

      recognition.onend = () => {
        const finalText =
          baseTextRef.current +
          (baseTextRef.current && finalSpeechRef.current ? " " : "") +
          finalSpeechRef.current;

        setInputText(finalText.trim());
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognition.start();

    } catch (err) {
      console.error(err);
      setError("Unable to start voice input.");
      setIsListening(false);
    }
  };

  // Generate Content
  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setError("Please enter or speak something first.");
      return;
    }

    try {
      setIsGenerating(true);
      setError("");
      setGeneratedContent("");
      setIsSaved(false);

      const response = await api.post("/content/generate", {
        inputText,
        format,
        tone
      });

      setGeneratedContent(response.data.result);

    } catch (err) {
      console.error("Generate error:", err);
      setError(
        err.response?.data?.message || "Unable to generate content."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Regenerate Content
  const handleRegenerate = async () => {
    if (!inputText.trim() || !generatedContent.trim()) return;

    try {
      setIsGenerating(true);
      setError("");
      setIsSaved(false);

      const response = await api.post("/content/regenerate", {
        inputText,
        format,
        tone,
        previousOutput: generatedContent
      });

      setGeneratedContent(response.data.result);

    } catch (err) {
      console.error("Regenerate error:", err);
      setError("Unable to regenerate content.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Copy Generated Content
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent);
      alert("Content copied successfully!");
    } catch (err) {
      setError("Unable to copy content.");
    }
  };

  // Save Generated Content
  const handleSave = async () => {
    try {
      await api.post("/history", {
        type: "generated",
        title: `${format.charAt(0).toUpperCase() + format.slice(1)} Content`,
        inputText,
        outputText: generatedContent,
        format,
        tone
      });

      setIsSaved(true);
      alert("Content saved successfully!");

    } catch (err) {
      console.error("Save error:", err);
      setError("Unable to save content.");
    }
  };

  // Stop speech recognition when leaving the page
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#E8E7F8] text-gray-800 p-5 md:p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#211B45]">
            AI Content Generator
          </h1>

          <p className="text-gray-600 text-sm mt-1">
            Turn your ideas into meaningful content.
          </p>
        </div>

        <button
          onClick={() => window.history.back()}
          className="text-sm text-indigo-800 hover:text-purple-800 border border-[#CBC7EB] bg-white rounded-xl px-4 py-2.5 transition hover:shadow-md"
        >
          ← Back
        </button>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* LEFT PANEL */}
        <div className="bg-white border border-[#CBC7EB] rounded-2xl p-6 md:p-8 shadow-md shadow-indigo-100/60 hover:shadow-lg transition">

          <h2 className="text-lg font-semibold text-[#211B45] mb-2">
            Your Input
          </h2>

          <p className="text-gray-600 text-sm mb-6">
            Type your prompt or use your voice.
          </p>

          {/* Input Textarea */}
          <textarea
            value={inputText}
            onChange={handleInputChange}
            placeholder="Example: Write an email to my professor requesting two days leave..."
            className="w-full h-[220px] resize-none bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-5 text-[#29234E] placeholder-gray-500 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition"
          />

          {/* Microphone Button */}
          <button
            onClick={handleVoiceInput}
            disabled={isGenerating}
            className={`w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition ${
              isListening
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-[#E5E1FF] text-indigo-900 hover:bg-[#D7D0FF]"
            } disabled:opacity-50`}
          >
            {isListening ? "Stop Speaking" : "🎙 Speak Your Prompt"}
          </button>

          <p className="text-xs text-gray-600 mt-2 text-center">
            {isListening
              ? "Listening... Your words will appear above."
              : "You can type and speak in the same input box."}
          </p>

          {/* Format */}
          <div className="mt-7">
            <label className="block text-sm font-semibold text-[#38315D] mb-2">
              Select Format
            </label>

            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              disabled={isGenerating}
              className="w-full bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-3 text-[#29234E] outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            >
              <option value="email">Email</option>
              <option value="article">Article</option>
               <option value="application">Application</option>
              <option value="letter">Letter</option>
              <option value="speech">Speech</option>
              <option value="story">Story</option>
              <option value="cover-letter">Cover-letter</option>
              <option value="paragraph">Paragraph</option>
              <option value="essay">Essay</option>
              <option value="notice">Notice</option>
              
            </select>
          </div>

          {/* Tone */}
          <div className="mt-5">
            <label className="block text-sm font-semibold text-[#38315D] mb-2">
              Select Tone
            </label>

            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              disabled={isGenerating}
              className="w-full bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-3 text-[#29234E] outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            >
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="creative">Creative</option>
              <option value="formal">formal</option>
              <option value="polite">polite</option>
              <option value="academic">academic</option>
              <option value="informative">informative</option>
              <option value="concise">concise</option>
              <option value="confident">confident</option>

            </select>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || isListening || !inputText.trim()}
            className="w-full mt-7 bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition duration-300 disabled:opacity-50"
          >
            {isGenerating ? "Generating..." : "Generate Content"}
          </button>

        </div>

        {/* RIGHT PANEL */}
        <div className="bg-white border border-[#CBC7EB] rounded-2xl p-6 md:p-8 shadow-md shadow-indigo-100/60 hover:shadow-lg transition">

          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-[#211B45]">
              Generated Content
            </h2>

            <span className="text-xs bg-[#E5E1FF] text-indigo-900 border border-[#C9C1F4] px-3 py-1 rounded-full font-semibold">
              {isGenerating ? "Generating" : generatedContent ? "Ready" : "Output"}
            </span>
          </div>

          <p className="text-gray-600 text-sm mb-6">
            Your AI-generated content will appear here.
          </p>

          {/* Generated Output */}
          <textarea
            value={generatedContent}
            onChange={(e) => {
              setGeneratedContent(e.target.value);
              setIsSaved(false);
            }}
            placeholder="Your generated content will appear here..."
            className="w-full h-[350px] resize-none bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-5 text-[#29234E] placeholder-gray-500 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition"
          />

          {/* Character Count */}
          <div className="flex justify-between items-center mt-4">
            <p className="text-gray-600 text-xs">
              {generatedContent.length} characters
            </p>

            <button
              onClick={() => {
                setGeneratedContent("");
                setIsSaved(false);
              }}
              disabled={!generatedContent.trim() || isGenerating}
              className="text-sm font-medium text-gray-600 hover:text-red-600 disabled:opacity-40"
            >
              Clear
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mt-6">

            <button
              onClick={handleCopy}
              disabled={!generatedContent.trim() || isGenerating}
              className="flex-1 border border-indigo-300 text-indigo-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-[#E5E1FF] transition disabled:opacity-40"
            >
              Copy
            </button>

            <button
              onClick={handleSave}
              disabled={!generatedContent.trim() || isGenerating || isSaved}
              className="flex-1 bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md shadow-indigo-200 hover:shadow-lg transition disabled:opacity-40"
            >
              {isSaved ? "Saved ✓" : "Save"}
            </button>

            <button
              onClick={handleRegenerate}
              disabled={!generatedContent.trim() || isGenerating}
              className="flex-1 border border-violet-300 text-violet-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-violet-100 transition disabled:opacity-40"
            >
              Regenerate
            </button>

          </div>

        </div>
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-center mt-5">
          {error}
        </p>
      )}

      {/* Footer */}
      <p className="text-center text-gray-500 text-xs mt-8">
        Speak.AI — Your ideas, powered by AI.
      </p>

    </div>
  );
}

export default AIContent;
