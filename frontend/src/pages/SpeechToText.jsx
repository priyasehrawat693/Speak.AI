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

const SPEECH_TO_UI = {
  "en-IN": "English",
  "hi-IN": "Hindi",
  "bn-IN": "Bengali",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "mr-IN": "Marathi",
  "gu-IN": "Gujarati",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "pa-IN": "Punjabi",
  "ur-IN": "Urdu",
};

const UI_TO_SPEECH = {
  English: "en-IN",
  Hindi: "hi-IN",
  Bengali: "bn-IN",
  Tamil: "ta-IN",
  Telugu: "te-IN",
  Marathi: "mr-IN",
  Gujarati: "gu-IN",
  Kannada: "kn-IN",
  Malayalam: "ml-IN",
  Punjabi: "pa-IN",
  Urdu: "ur-IN",
};

const styleTags = `
  @keyframes wavePulse {
    0%, 100% { transform: scaleY(0.4); }
    50% { transform: scaleY(1.2); }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .wave-bar { animation: wavePulse 1.1s ease-in-out infinite; transform-origin: bottom; }
  .spinner { animation: spin 0.9s linear infinite; }
`;

function SpeechToText() {
  const [language, setLanguage] = useState("en-IN");
  const [transcript, setTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);

  // Translation modal
  const [showTranslate, setShowTranslate] = useState(false);
  const [translateTarget, setTranslateTarget] = useState("Hindi");
  const [isTranslating, setIsTranslating] = useState(false);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const lastAudioRef = useRef(null);

  const transcriptRef = useRef("");
  const baseTranscriptRef = useRef("");
  const timerRef = useRef(null);

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const formatTime = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  // -------- Start Recording --------
  const startRecording = async () => {
    try {
      setError("");

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setError(
          "Speech Recognition is not supported in this browser. Please use Chrome or Edge."
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      streamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm"
        });
        lastAudioRef.current = audioBlob;

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      recorder.start();

      const recognition = new SpeechRecognition();

      recognition.lang = language;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognitionRef.current = recognition;
      baseTranscriptRef.current = transcriptRef.current;

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const spokenText = result[0].transcript;

          if (result.isFinal) finalText += spokenText + " ";
          else interimText += spokenText;
        }

        const newTranscript =
          baseTranscriptRef.current + finalText + interimText;

        setTranscript(newTranscript);
        transcriptRef.current = newTranscript;
        setIsSaved(false);
      };

      recognition.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);

        if (event.error === "not-allowed") {
          setError("Microphone permission denied. Please allow microphone access.");
        } else if (event.error === "network") {
          setError(
            "Speech recognition network error. Please try Chrome or check your internet connection."
          );
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setError("Speech recognition failed. Please try again.");
        }
      };

      recognition.start();
      setIsRecording(true);

    } catch (err) {
      console.error("Recording error:", err);
      setError("Unable to start recording. Please check microphone permission.");

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    }
  };

  // -------- Stop Recording --------
  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }

    setIsRecording(false);
  };

  // -------- Regenerate via Gemini --------
  const regenerateTranscript = async () => {
    if (!lastAudioRef.current) {
      setError("Please record audio first.");
      return;
    }

    try {
      setIsTranscribing(true);
      setError("");

      const formData = new FormData();
      formData.append("audio", lastAudioRef.current, "recording.webm");
      formData.append("language", SPEECH_TO_UI[language] || "English");

      const response = await api.post("/speech/transcribe-speech", formData);

      const newTranscript = response.data.transcript;

      setTranscript(newTranscript);
      transcriptRef.current = newTranscript;
      setIsSaved(false);
    } catch (err) {
      console.error("Regeneration error:", err);
      setError("Unable to regenerate transcript.");
    } finally {
      setIsTranscribing(false);
    }
  };

  // -------- Copy --------
  const copyTranscript = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setToast("Copied to clipboard!");
    } catch {
      setError("Unable to copy text.");
    }
  };

  // -------- Save --------
  const saveTranscript = async () => {
    try {
      await api.post("/history", {
        type: "speech",
        title: "Speech Transcription",
        inputText: "",
        outputText: transcript,
        format: "transcription",
        tone: ""
      });

      setIsSaved(true);
      setToast("Transcript saved successfully!");
    } catch (err) {
      console.error("Save error:", err);
      setError("Unable to save transcript.");
    }
  };

  // -------- Translate transcript --------
  const handleTranslate = async () => {
    if (!transcript.trim()) return;

    const sourceLang = SPEECH_TO_UI[language] || "English";

    if (sourceLang === translateTarget) {
      setError("Source and target languages cannot be the same.");
      return;
    }

    try {
      setIsTranslating(true);
      setError("");

      const response = await api.post("/translate", {
        text: transcript,
        sourceLanguage: sourceLang,
        targetLanguage: translateTarget,
      });

      const translated = response.data.data.translatedText;

      // Append to the transcript (keep original + translation separated)
      const combined = `${transcript}\n\n────────────\n\n${translated}`;

      setTranscript(combined);
      transcriptRef.current = combined;
      setIsSaved(false);
      setShowTranslate(false);
      setToast(`Translated to ${translateTarget}!`);
    } catch (err) {
      console.error("Translate error:", err);
      setError(
        err.response?.data?.message || "Unable to translate transcript."
      );
    } finally {
      setIsTranslating(false);
    }
  };

  // -------- Cleanup --------
  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Status badge
  const statusInfo = isRecording
    ? { label: "Live", cls: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500" }
    : isTranscribing
    ? { label: "Processing", cls: "bg-yellow-100 text-yellow-800 border-yellow-200", dot: "bg-yellow-500" }
    : isSaved
    ? { label: "Saved", cls: "bg-green-100 text-green-800 border-green-200", dot: "bg-green-500" }
    : { label: "Ready", cls: "bg-[#E5E1FF] text-indigo-900 border-[#C9C1F4]", dot: "bg-indigo-500" };

  return (
    <div className="min-h-screen bg-[#E8E7F8] text-gray-800 relative overflow-hidden">
      <style>{styleTags}</style>

      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-violet-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-indigo-300/30 blur-3xl" />

      <Navbar />

      <div className="relative max-w-7xl mx-auto p-5 md:p-8">

        <PageHeader
          title="Speech to Text"
          subtitle="Convert your voice into clear, editable text."
        />

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* LEFT PANEL */}
          <div className="bg-white border border-[#CBC7EB] rounded-2xl p-6 md:p-8 shadow-md shadow-indigo-100/60 hover:shadow-lg transition">

            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-[#211B45]">
                Voice Recording
              </h2>
              <span className="text-[10px] uppercase tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-full font-bold">
                Step 1
              </span>
            </div>

            <p className="text-gray-600 text-sm mb-8">
              Select your language and start speaking.
            </p>

            {/* Language Selector */}
            <label className="text-sm text-[#38315D] block mb-2 font-semibold">
              Select Language
            </label>

            <select
              value={language}
              disabled={isRecording || isTranscribing}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-3 text-[#29234E] outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition disabled:opacity-60"
            >
              {Object.entries(SPEECH_TO_UI).map(([code, label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>

            {/* Microphone Area */}
            <div className="flex flex-col items-center justify-center py-10">

              {/* Mic circle */}
              <div className="relative">
                {isRecording && (
                  <>
                    <span className="absolute inset-0 rounded-full bg-red-400/40 animate-ping" />
                    <span className="absolute inset-0 rounded-full bg-red-400/20 animate-ping [animation-delay:0.6s]" />
                  </>
                )}
                <div
                  className={`relative w-28 h-28 rounded-full bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-900 flex items-center justify-center shadow-xl shadow-indigo-300`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="42"
                    height="42"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="2" width="6" height="12" rx="3" />
                    <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="23" />
                    <line x1="8" y1="23" x2="16" y2="23" />
                  </svg>
                </div>
              </div>

              {/* Live waveform + timer */}
              {isRecording && (
                <div className="mt-6 flex flex-col items-center gap-3">
                  <div className="flex items-end gap-1 h-8">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                      <div
                        key={i}
                        className="wave-bar w-1.5 rounded-full bg-gradient-to-t from-indigo-600 to-violet-400"
                        style={{
                          height: `${12 + (i % 4) * 7}px`,
                          animationDelay: `${i * 0.08}s`
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-red-600 font-mono font-semibold text-lg">
                    {formatTime(recordingTime)}
                  </p>
                </div>
              )}

              <p className="text-[#211B45] mt-6 font-semibold">
                {isRecording
                  ? "Listening..."
                  : isTranscribing
                  ? "Regenerating transcript..."
                  : "Ready to listen"}
              </p>

              <p className="text-gray-600 text-sm mt-2 text-center max-w-xs">
                {isRecording
                  ? "Your words will appear while you speak."
                  : isTranscribing
                  ? "Please wait while Gemini processes your audio."
                  : "Click below to start speaking."}
              </p>

              {/* Start / Stop */}
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  disabled={isTranscribing}
                  className="mt-7 bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition duration-300 disabled:opacity-50 flex items-center gap-2"
                >
                  {isTranscribing && (
                    <span className="spinner inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full" />
                  )}
                  {isTranscribing ? "Processing..." : "🎙 Start Recording"}
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="mt-7 bg-red-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-red-700 shadow-md transition flex items-center gap-2"
                >
                  ⏹ Stop Recording
                </button>
              )}

            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 text-sm mb-4">
                <span className="shrink-0">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div className="border-t border-[#DCD8F0] pt-5 text-center">
              <p className="text-gray-500 text-xs">
                Make sure your microphone is connected and ready.
              </p>
            </div>

          </div>

          {/* RIGHT PANEL */}
          <div className="bg-white border border-[#CBC7EB] rounded-2xl p-6 md:p-8 shadow-md shadow-indigo-100/60 hover:shadow-lg transition">

            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-[#211B45]">
                Your Transcript
              </h2>

              <span
                className={`text-xs border px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 ${statusInfo.cls}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot} ${isRecording ? "animate-pulse" : ""}`} />
                {statusInfo.label}
              </span>
            </div>

            <p className="text-gray-600 text-sm mb-6">
              Your spoken words will appear here while you speak.
            </p>

            {/* Transcript Editor */}
            <textarea
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                transcriptRef.current = e.target.value;
                setIsSaved(false);
              }}
              placeholder="Your converted text will appear here..."
              className="w-full h-[350px] resize-none bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-5 text-[#29234E] placeholder:text-gray-500 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition"
            />

            {/* Bottom info row */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <p className="text-gray-600 text-xs">
                {transcript.length} characters
              </p>

              <button
                disabled={!transcript.trim() || isRecording || isTranscribing}
                onClick={() => {
                  setTranscript("");
                  transcriptRef.current = "";
                  setIsSaved(false);
                }}
                className="text-sm font-medium text-gray-600 hover:text-red-600 disabled:opacity-40"
              >
                Clear
              </button>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              <button
                onClick={copyTranscript}
                disabled={!transcript.trim() || isRecording || isTranscribing}
                className="border border-indigo-300 text-indigo-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-[#E5E1FF] hover:-translate-y-0.5 transition disabled:opacity-40 disabled:hover:translate-y-0"
              >
                Copy
              </button>

              <button
                onClick={() => setShowTranslate(true)}
                disabled={!transcript.trim() || isRecording || isTranscribing}
                className="border border-cyan-300 text-cyan-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-cyan-50 hover:-translate-y-0.5 transition disabled:opacity-40 disabled:hover:translate-y-0"
              >
                🌍 Translate
              </button>

              <button
                onClick={saveTranscript}
                disabled={!transcript.trim() || isRecording || isTranscribing || isSaved}
                className="bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md shadow-indigo-200 hover:shadow-lg transition disabled:opacity-40"
              >
                {isSaved ? "Saved ✓" : "Save"}
              </button>

              <button
                onClick={regenerateTranscript}
                disabled={!lastAudioRef.current || isRecording || isTranscribing}
                className="border border-violet-300 text-violet-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-violet-100 hover:-translate-y-0.5 transition disabled:opacity-40 disabled:hover:translate-y-0"
              >
                {isTranscribing ? "Regenerating..." : "Regenerate"}
              </button>
            </div>

          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-8">
          Speak.AI — Your voice, transformed into text.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-indigo-900 text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-medium">
          {toast}
        </div>
      )}

      {/* Translate Modal */}
      {showTranslate && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isTranslating && setShowTranslate(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#211B45]">
                🌍 Translate Transcript
              </h3>
              <button
                onClick={() => !isTranslating && setShowTranslate(false)}
                className="text-gray-500 hover:text-gray-800 text-xl"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-5">
              Translate your transcript from{" "}
              <span className="font-semibold text-indigo-700">
                {SPEECH_TO_UI[language] || "English"}
              </span>{" "}
              to:
            </p>

            <select
              value={translateTarget}
              onChange={(e) => setTranslateTarget(e.target.value)}
              disabled={isTranslating}
              className="w-full bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-3 text-[#29234E] outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 mb-5"
            >
              {SUPPORTED_LANGUAGES.filter(
                (l) => l !== (SPEECH_TO_UI[language] || "English")
              ).map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>

            <div className="flex gap-3">
              <button
                onClick={() => setShowTranslate(false)}
                disabled={isTranslating}
                className="flex-1 border border-gray-300 text-gray-700 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                onClick={handleTranslate}
                disabled={isTranslating}
                className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md shadow-cyan-200 hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isTranslating ? (
                  <>
                    <span className="spinner inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full" />
                    Translating...
                  </>
                ) : (
                  "Translate"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default SpeechToText;