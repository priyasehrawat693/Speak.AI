import { useState, useRef, useEffect } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";

const SUPPORTED_LANGUAGES = [
  "English", "Hindi", "Bengali", "Tamil", "Telugu", "Marathi",
  "Gujarati", "Kannada", "Malayalam", "Punjabi", "Urdu",
  "French", "Spanish", "German", "Japanese", "Korean",
  "Chinese", "Arabic", "Portuguese", "Russian"
];

const SPEECH_CODE = {
  English: "en-IN", Hindi: "hi-IN", Bengali: "bn-IN", Tamil: "ta-IN",
  Telugu: "te-IN", Marathi: "mr-IN", Gujarati: "gu-IN", Kannada: "kn-IN",
  Malayalam: "ml-IN", Punjabi: "pa-IN", Urdu: "ur-IN",
  French: "fr-FR", Spanish: "es-ES", German: "de-DE", Japanese: "ja-JP",
  Korean: "ko-KR", Chinese: "zh-CN", Arabic: "ar-SA",
  Portuguese: "pt-PT", Russian: "ru-RU"
};

const MAX_CHARS = 5000;

const styleTags = `
  @keyframes spin { to { transform: rotate(360deg); } }
  .spinner { animation: spin 0.9s linear infinite; }
`;

function Translate() {
  const [text, setText] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("English");
  const [targetLanguage, setTargetLanguage] = useState("Hindi");

  const [translatedText, setTranslatedText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const recognitionRef = useRef(null);
  const baseTextRef = useRef("");
  const finalSpeechRef = useRef("");

  // Load saved language preferences
  useEffect(() => {
    const savedSource = localStorage.getItem("speakai_translate_source");
    const savedTarget = localStorage.getItem("speakai_translate_target");
    if (savedSource && SUPPORTED_LANGUAGES.includes(savedSource)) {
      setSourceLanguage(savedSource);
    }
    if (savedTarget && SUPPORTED_LANGUAGES.includes(savedTarget)) {
      setTargetLanguage(savedTarget);
    }
  }, []);

  // Save language preferences
  useEffect(() => {
    localStorage.setItem("speakai_translate_source", sourceLanguage);
    localStorage.setItem("speakai_translate_target", targetLanguage);
  }, [sourceLanguage, targetLanguage]);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // Auto-fix: if user picks same language, swap the other dropdown
  const handleSourceChange = (value) => {
    setSourceLanguage(value);
    setIsSaved(false);
    if (value === targetLanguage) {
      const other = SUPPORTED_LANGUAGES.find((l) => l !== value);
      setTargetLanguage(other);
    }
  };

  const handleTargetChange = (value) => {
    setTargetLanguage(value);
    setIsSaved(false);
    if (value === sourceLanguage) {
      const other = SUPPORTED_LANGUAGES.find((l) => l !== value);
      setSourceLanguage(other);
    }
  };

  // -------- Voice input --------
  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported. Please use Chrome or Edge.");
      return;
    }

    try {
      setError("");
      const recognition = new SpeechRecognition();
      recognition.lang = SPEECH_CODE[sourceLanguage] || "en-IN";
      recognition.continuous = true;
      recognition.interimResults = true;

      baseTextRef.current = text;
      finalSpeechRef.current = "";
      recognitionRef.current = recognition;

      recognition.onstart = () => setIsListening(true);

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const t = result[0].transcript;
          if (result.isFinal) finalText += t + " ";
          else interimText += t;
        }

        finalSpeechRef.current = finalText;
        const updated =
          baseTextRef.current +
          (baseTextRef.current ? " " : "") +
          finalText + interimText;

        setText(updated);
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed") {
          setError("Please allow microphone permission.");
        } else if (event.error === "network") {
          setError("Speech recognition network error.");
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setError("Voice input failed. Please try again.");
        }
      };

      recognition.onend = () => {
        const finalText =
          baseTextRef.current +
          (baseTextRef.current && finalSpeechRef.current ? " " : "") +
          finalSpeechRef.current;

        setText(finalText.trim());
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

  // -------- Translate --------
  const handleTranslate = async () => {
    if (!text.trim()) {
      setError("Please enter or speak some text first.");
      return;
    }
    if (sourceLanguage === targetLanguage) {
      setError("Source and target languages cannot be the same.");
      return;
    }
    if (text.length > MAX_CHARS) {
      setError(`Text cannot exceed ${MAX_CHARS} characters.`);
      return;
    }

    try {
      setIsTranslating(true);
      setError("");
      setTranslatedText("");
      setIsSaved(false);

      const response = await api.post("/translate", {
        text,
        sourceLanguage,
        targetLanguage
      });

      setTranslatedText(response.data.data.translatedText);
    } catch (err) {
      console.error("Translate error:", err);
      setError(
        err.response?.data?.message || "Unable to translate text."
      );
    } finally {
      setIsTranslating(false);
    }
  };

  // Keyboard shortcut: Ctrl/Cmd + Enter
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isTranslating && !isListening && text.trim()) {
        handleTranslate();
      }
    }
  };

  // -------- Swap languages --------
  const handleSwap = () => {
    const oldSource = sourceLanguage;
    const oldTarget = targetLanguage;

    setSourceLanguage(oldTarget);
    setTargetLanguage(oldSource);

    if (translatedText.trim()) {
      setText(translatedText);
      setTranslatedText(text);
      setIsSaved(false);
    }
  };

  // -------- Copy --------
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(translatedText);
      setToast("Translation copied!");
    } catch {
      setError("Unable to copy text.");
    }
  };

  // -------- Save --------
  const handleSave = async () => {
    try {
      await api.post("/history", {
        type: "translation",
        title: `${sourceLanguage} → ${targetLanguage} Translation`,
        inputText: text,
        outputText: translatedText,
        format: "translation",
        tone: ""
      });

      setIsSaved(true);
      setToast("Translation saved!");
    } catch (err) {
      console.error("Save error:", err);
      setError("Unable to save translation.");
    }
  };

  // -------- Speak back (TTS) --------
  const handleSpeak = () => {
    if (!translatedText.trim()) return;

    // Stop if already speaking
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(translatedText);
    utterance.lang = SPEECH_CODE[targetLanguage] || "en-US";

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Cleanup
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // -------- Status badge --------
  const statusInfo = isTranslating
    ? { label: "Translating", cls: "bg-yellow-100 text-yellow-800 border-yellow-200", dot: "bg-yellow-500" }
    : translatedText
    ? { label: "Ready", cls: "bg-green-100 text-green-800 border-green-200", dot: "bg-green-500" }
    : { label: "Output", cls: "bg-[#E5E1FF] text-indigo-900 border-[#C9C1F4]", dot: "bg-indigo-500" };

  // Character limit warning
  const charLimitNear = text.length > MAX_CHARS * 0.9;
  const charLimitOver = text.length > MAX_CHARS;

  return (
    <div className="min-h-screen bg-[#E8E7F8] text-gray-800 relative overflow-hidden">
      <style>{styleTags}</style>

      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-violet-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-indigo-300/30 blur-3xl" />

      <Navbar />

      <div className="relative max-w-7xl mx-auto p-5 md:p-8">

        <PageHeader
          title="Translation"
          subtitle="Translate text or voice between 20 languages."
        />

        {/* Language Selector Row */}
        <div className="bg-white border border-[#CBC7EB] rounded-2xl p-5 shadow-md shadow-indigo-100/60 mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-3">

            <div className="flex-1 w-full">
              <label className="text-xs font-semibold text-[#38315D] block mb-2">
                From
              </label>
              <select
                value={sourceLanguage}
                onChange={(e) => handleSourceChange(e.target.value)}
                disabled={isTranslating || isListening}
                className="w-full bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-3 text-[#29234E] outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSwap}
              disabled={isTranslating || isListening}
              className="mt-5 sm:mt-6 w-12 h-12 rounded-full bg-[#E5E1FF] text-indigo-900 flex items-center justify-center text-lg font-bold hover:bg-[#D7D0FF] hover:scale-105 transition disabled:opacity-50 disabled:hover:scale-100"
              title="Swap languages"
            >
              ⇄
            </button>

            <div className="flex-1 w-full">
              <label className="text-xs font-semibold text-[#38315D] block mb-2">
                To
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => handleTargetChange(e.target.value)}
                disabled={isTranslating || isListening}
                className="w-full bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-3 text-[#29234E] outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* LEFT — Source */}
          <div className="bg-white border border-[#CBC7EB] rounded-2xl p-6 md:p-8 shadow-md shadow-indigo-100/60 hover:shadow-lg transition">

            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-[#211B45]">
                Source Text ({sourceLanguage})
              </h2>
              <span className="text-[10px] uppercase tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-full font-bold">
                Step 1
              </span>
            </div>

            <p className="text-gray-600 text-sm mb-6">
              Type or speak the text you want to translate.
            </p>

            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setIsSaved(false);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Enter text to translate..."
              className="w-full h-[250px] resize-none bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-5 text-[#29234E] placeholder-gray-500 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition"
            />

            {/* Char count with warning */}
            <div className="flex justify-between items-center mt-2">
              <p
                className={`text-xs ${
                  charLimitOver
                    ? "text-red-600 font-semibold"
                    : charLimitNear
                    ? "text-yellow-600 font-semibold"
                    : "text-gray-500"
                }`}
              >
                {text.length} / {MAX_CHARS}
              </p>
              <button
                onClick={() => { setText(""); setIsSaved(false); }}
                disabled={!text.trim() || isTranslating}
                className="text-xs font-medium text-gray-500 hover:text-red-600 disabled:opacity-40"
              >
                Clear
              </button>
            </div>

            <button
              onClick={handleVoiceInput}
              disabled={isTranslating}
              className={`w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition ${
                isListening
                  ? "bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-200"
                  : "bg-[#E5E1FF] text-indigo-900 hover:bg-[#D7D0FF]"
              } disabled:opacity-50`}
            >
              {isListening
                ? "⏹ Stop Speaking"
                : `🎙 Speak in ${sourceLanguage}`}
            </button>

            <p className="text-xs text-gray-500 mt-2 text-center">
              {isListening
                ? "Listening... Your words will appear above."
                : "Or press Ctrl+Enter to translate."}
            </p>

            <button
              onClick={handleTranslate}
              disabled={isTranslating || isListening || !text.trim() || charLimitOver}
              className="w-full mt-5 bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-6 py-3.5 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition duration-300 disabled:opacity-50 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              {isTranslating ? (
                <>
                  <span className="spinner inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full" />
                  Translating...
                </>
              ) : (
                <>Translate to {targetLanguage}</>
              )}
            </button>

          </div>

          {/* RIGHT — Output */}
          <div className="bg-white border border-[#CBC7EB] rounded-2xl p-6 md:p-8 shadow-md shadow-indigo-100/60 hover:shadow-lg transition">

            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-[#211B45]">
                Translation ({targetLanguage})
              </h2>
              <span
                className={`text-xs border px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 ${statusInfo.cls}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot} ${isTranslating ? "animate-pulse" : ""}`}
                />
                {statusInfo.label}
              </span>
            </div>

            <p className="text-gray-600 text-sm mb-6">
              Your translated text will appear here.
            </p>

            <textarea
              value={translatedText}
              onChange={(e) => {
                setTranslatedText(e.target.value);
                setIsSaved(false);
              }}
              placeholder="Translation will appear here..."
              className="w-full h-[250px] resize-none bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-5 text-[#29234E] placeholder-gray-500 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition"
            />

            <div className="flex justify-between items-center mt-3">
              <p className="text-gray-600 text-xs">
                {translatedText.length} characters
              </p>
              <button
                onClick={() => { setTranslatedText(""); setIsSaved(false); }}
                disabled={!translatedText.trim() || isTranslating}
                className="text-sm font-medium text-gray-600 hover:text-red-600 disabled:opacity-40"
              >
                Clear
              </button>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-3 mt-6">
              <button
                onClick={handleCopy}
                disabled={!translatedText.trim() || isTranslating}
                className="border border-indigo-300 text-indigo-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-[#E5E1FF] hover:-translate-y-0.5 transition disabled:opacity-40 disabled:hover:translate-y-0"
              >
                Copy
              </button>

              <button
                onClick={handleSpeak}
                disabled={!translatedText.trim() || isTranslating}
                className={`border px-4 py-3 rounded-xl text-sm font-semibold hover:-translate-y-0.5 transition disabled:opacity-40 disabled:hover:translate-y-0 ${
                  isSpeaking
                    ? "border-red-300 text-red-800 bg-red-50 hover:bg-red-100"
                    : "border-violet-300 text-violet-800 hover:bg-violet-100"
                }`}
              >
                {isSpeaking ? "⏹ Stop" : "🔊 Listen"}
              </button>

              <button
                onClick={handleSave}
                disabled={!translatedText.trim() || isTranslating || isSaved}
                className="bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md shadow-indigo-200 hover:shadow-lg transition disabled:opacity-40"
              >
                {isSaved ? "Saved ✓" : "Save"}
              </button>
            </div>

          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 text-sm mt-5">
            <span className="shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <p className="text-center text-gray-500 text-xs mt-8">
          Speak.AI — Translate your words across languages.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-indigo-900 text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-medium">
          {toast}
        </div>
      )}

    </div>
  );
}

export default Translate;