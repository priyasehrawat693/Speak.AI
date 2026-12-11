
import { useState, useRef, useEffect } from "react";
import api from "../services/api";

function SpeechToText() {
  const [language, setLanguage] = useState("en-IN");
  const [transcript, setTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const lastAudioRef = useRef(null);

  const transcriptRef = useRef("");
  const baseTranscriptRef = useRef("");

  // Start Recording
  const startRecording = async () => {
    try {
      setError("");

      const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setError(
          "Speech Recognition is not supported in this browser. Please use Chrome or Edge."
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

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

          if (result.isFinal) {
            finalText += spokenText + " ";
          } else {
            interimText += spokenText;
          }
        }

        const newTranscript =
          baseTranscriptRef.current +
          finalText +
          interimText;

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

  // Stop Recording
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

  // Regenerate using Gemini backend
  const regenerateTranscript = async () => {
    if (!lastAudioRef.current) {
      setError("Please record audio first.");
      return;
    }

    try {
      setIsTranscribing(true);
      setError("");

      const formData = new FormData();

      formData.append(
        "audio",
        lastAudioRef.current,
        "recording.webm"
      );

      formData.append(
        "language",
        language === "hi-IN" ? "Hindi" : "English"
      );

      const response = await api.post(
        "/speech/transcribe-speech",
        formData
      );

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

  // Copy Transcript
  const copyTranscript = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      alert("Text copied successfully!");
    } catch (err) {
      setError("Unable to copy text.");
    }
  };

  // Save Transcript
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
      alert("Transcript saved successfully!");

    } catch (err) {
      console.error("Save error:", err);
      setError("Unable to save transcript.");
    }
  };

  // Cleanup microphone when leaving page
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#E8E7F8] text-gray-800 p-5 md:p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#211B45]">
            Speech to Text
          </h1>

          <p className="text-gray-600 text-sm mt-1">
            Convert your voice into clear, editable text.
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
            Voice Recording
          </h2>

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
            className="w-full bg-[#F0EEFF] border border-[#CBC7EB] rounded-xl p-3 text-[#29234E] outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition"
          >
            <option value="en-IN">English</option>
            <option value="hi-IN">Hindi</option>
          </select>

          {/* Microphone Area */}
          <div className="flex flex-col items-center justify-center py-12">

            <div
              className={`w-28 h-28 rounded-full bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-900 flex items-center justify-center shadow-xl shadow-indigo-300 ${
                isRecording ? "animate-pulse" : ""
              }`}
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

            <p className="text-[#211B45] mt-6 font-semibold">
              {isRecording
                ? "Listening..."
                : isTranscribing
                ? "Regenerating transcript..."
                : "Ready to listen"}
            </p>

            <p className="text-gray-600 text-sm mt-2 text-center">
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
                className="mt-7 bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition duration-300 disabled:opacity-50"
              >
                Start Recording
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="mt-7 bg-red-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-red-700 shadow-md transition"
              >
                Stop Recording
              </button>
            )}

          </div>

          {/* Error */}
          {error && (
            <p className="text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-center mb-4">
              {error}
            </p>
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

            <span className="text-xs bg-[#E5E1FF] text-indigo-900 border border-[#C9C1F4] px-3 py-1 rounded-full font-semibold">
              {isRecording
                ? "Live"
                : isTranscribing
                ? "Processing"
                : isSaved
                ? "Saved"
                : "Ready"}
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

          {/* Bottom Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-5">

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
              className="border border-[#CBC7EB] text-[#38315D] px-4 py-2 rounded-lg text-sm hover:bg-[#E5E1FF] hover:text-indigo-900 transition disabled:opacity-40"
            >
              Clear Text
            </button>

          </div>

          {/* Copy / Save / Regenerate */}
          <div className="flex flex-wrap gap-3 mt-5">

            <button
              onClick={copyTranscript}
              disabled={!transcript.trim() || isRecording || isTranscribing}
              className="flex-1 border border-indigo-300 text-indigo-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-[#E5E1FF] transition disabled:opacity-40"
            >
              Copy
            </button>

            <button
              onClick={saveTranscript}
              disabled={!transcript.trim() || isRecording || isTranscribing || isSaved}
              className="flex-1 bg-gradient-to-r from-indigo-700 to-violet-800 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md shadow-indigo-200 hover:shadow-lg transition disabled:opacity-40"
            >
              {isSaved ? "Saved ✓" : "Save"}
            </button>

            <button
              onClick={regenerateTranscript}
              disabled={!lastAudioRef.current || isRecording || isTranscribing}
              className="flex-1 border border-violet-300 text-violet-800 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-violet-100 transition disabled:opacity-40"
            >
              Regenerate
            </button>

          </div>

        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-gray-500 text-xs mt-8">
        Speak.AI — Your voice, transformed into text.
      </p>

    </div>
  );
}

export default SpeechToText;
