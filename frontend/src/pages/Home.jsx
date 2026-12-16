import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

// Small floating animation for hero decorations
const floatStyle = `
  @keyframes floaty {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  @keyframes floaty2 {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(8px); }
  }
  @keyframes pulseWave {
    0%, 100% { transform: scaleY(0.7); }
    50% { transform: scaleY(1.1); }
  }
  .animate-floaty { animation: floaty 4s ease-in-out infinite; }
  .animate-floaty2 { animation: floaty2 5s ease-in-out infinite; }
  .wave-bar { animation: pulseWave 1.4s ease-in-out infinite; transform-origin: bottom; }
`;

function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8f8ff] overflow-hidden">
      <style>{floatStyle}</style>

      <Navbar />

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-6 pt-16 pb-12">

        {/* Background Decorations */}
        <div className="absolute top-10 right-0 w-72 h-72 bg-violet-300/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-indigo-300/20 rounded-full blur-3xl" />

        <div className="relative grid lg:grid-cols-2 gap-12 items-center">

          {/* LEFT CONTENT */}
          <div className="space-y-7">

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-semibold">
              <span className="text-lg">✨</span>
              Your AI-powered creative workspace
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
              Your voice.
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600">
                Your ideas.
              </span>
              <span className="block">
                Your words.
              </span>
            </h1>

            <p className="text-gray-600 text-lg leading-8 max-w-xl">
              Speak freely, write effortlessly and let AI
              transform your thoughts into beautiful,
              meaningful content. Welcome to a smarter
              way of expressing yourself.
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => navigate("/speech-to-text")}
                className="px-7 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-1 transition duration-300"
              >
                Start Speaking 🎙️
              </button>

              <button
                onClick={() => navigate("/ai-content")}
                className="px-7 py-4 rounded-xl bg-white border border-indigo-200 text-indigo-700 font-semibold hover:bg-indigo-50 hover:-translate-y-1 transition duration-300"
              >
                Explore AI ✨
              </button>

              <button
                onClick={() => navigate("/translate")}
                className="px-7 py-4 rounded-xl bg-white border border-cyan-200 text-cyan-700 font-semibold hover:bg-cyan-50 hover:-translate-y-1 transition duration-300"
              >
                Translate 🌍
              </button>
            </div>

            {/* Small Highlights */}
            <div className="flex flex-wrap gap-6 pt-4 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                Easy to use
              </span>
              <span className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                AI powered
              </span>
              <span className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                20+ languages
              </span>
              <span className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                Save your work
              </span>
            </div>

          </div>

          {/* RIGHT MIC ILLUSTRATION */}
          <div className="relative flex items-center justify-center min-h-[380px]">

            {/* Glow */}
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 bg-violet-400/30 rounded-full blur-3xl" />

            {/* Outer Circle */}
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 shadow-2xl shadow-violet-300 flex items-center justify-center">

              {/* Decorative Rings */}
              <div className="absolute inset-5 rounded-full border border-white/20" />
              <div className="absolute inset-10 rounded-full border border-white/20" />
              <div className="absolute inset-16 rounded-full border border-white/10" />

              {/* Microphone Circle */}
              <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-white/15 backdrop-blur-xl border border-white/30 flex items-center justify-center shadow-xl">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-20 h-20 sm:w-24 sm:h-24"
                >
                  <rect x="9" y="2" width="6" height="12" rx="3" />
                  <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                  <path d="M12 19v3" />
                  <path d="M8 22h8" />
                </svg>
              </div>

              {/* Floating Voice Waves */}
              <div className="absolute -left-5 top-1/3 bg-white rounded-2xl shadow-xl px-5 py-4 flex items-end gap-1.5 animate-floaty">
                {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                  <div
                    key={item}
                    className="wave-bar w-1.5 rounded-full bg-gradient-to-t from-indigo-600 to-violet-400"
                    style={{
                      height: `${12 + (item % 4) * 10}px`,
                      animationDelay: `${item * 0.1}s`
                    }}
                  />
                ))}
              </div>

              {/* Floating AI Card */}
              <div className="absolute -right-5 bottom-12 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 animate-floaty2">
                <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-xl">
                  ✨
                </div>
                <div>
                  <p className="text-xs text-gray-500">Powered by AI</p>
                  <p className="font-bold text-gray-800 text-sm">Smart Writing</p>
                </div>
              </div>

              {/* Floating Language Pill */}
              <div className="absolute -left-10 bottom-6 bg-white rounded-full shadow-xl px-4 py-2 flex items-center gap-2 animate-floaty">
                <span className="text-lg">🌐</span>
                <span className="font-semibold text-gray-700 text-sm">20+ Languages</span>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* STATS STRIP */}
      <section className="max-w-7xl mx-auto px-6 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "20+", label: "Languages" },
            { value: "30+", label: "Content formats" },
            { value: "15+", label: "Writing tones" },
            { value: "100%", label: "Voice powered" },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white border border-indigo-100 rounded-2xl p-5 text-center shadow-sm hover:shadow-md transition"
            >
              <p className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                {s.value}
              </p>
              <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="relative max-w-7xl mx-auto px-6 py-16">

        <div className="text-center mb-12">
          <p className="text-sm font-bold tracking-widest text-indigo-600 uppercase">
            Explore Speak.AI
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-3">
            What would you like to create?
          </h2>
          <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
            Choose your creative tool and bring your ideas to life
            with the power of AI.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-8">

          {/* SPEECH TO TEXT CARD */}
          <div
            onClick={() => navigate("/speech-to-text")}
            className="group cursor-pointer relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-8 sm:p-10 text-white shadow-xl shadow-indigo-200 hover:-translate-y-2 hover:shadow-2xl transition duration-300"
          >
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-white/10 rounded-full blur-2xl" />

            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mb-7">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-9 h-9"
                >
                  <rect x="9" y="2" width="6" height="12" rx="3" />
                  <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                  <path d="M12 19v3" />
                  <path d="M8 22h8" />
                </svg>
              </div>

              <p className="text-indigo-200 text-sm font-semibold tracking-wider uppercase">
                Speak naturally
              </p>
              <h3 className="text-3xl font-bold mt-3">
                Speech to Text
              </h3>
              <p className="text-indigo-100 leading-7 mt-4 max-w-md">
                Turn your voice into text instantly.
                Speak in Hindi or English and watch
                your words appear on the screen.
              </p>

              <div className="flex flex-wrap gap-2 mt-6">
                <span className="px-3 py-1.5 rounded-full bg-white/15 text-sm">
                  🎙️ Voice Recognition
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/15 text-sm">
                  ✍️ Text Editing
                </span>
              </div>

              <div className="mt-9 flex items-center justify-between">
                <span className="font-semibold">Start converting</span>
                <span className="w-11 h-11 rounded-full bg-white text-indigo-700 flex items-center justify-center text-xl group-hover:translate-x-2 transition">
                  →
                </span>
              </div>
            </div>
          </div>

          {/* AI CONTENT CARD */}
          <div
            onClick={() => navigate("/ai-content")}
            className="group cursor-pointer relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-700 via-violet-600 to-fuchsia-600 p-8 sm:p-10 text-white shadow-xl shadow-purple-200 hover:-translate-y-2 hover:shadow-2xl transition duration-300"
          >
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-white/10 rounded-full blur-2xl" />

            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mb-7 text-4xl">
                ✨
              </div>

              <p className="text-purple-200 text-sm font-semibold tracking-wider uppercase">
                Create with intelligence
              </p>
              <h3 className="text-3xl font-bold mt-3">
                AI Generated Content
              </h3>
              <p className="text-purple-100 leading-7 mt-4 max-w-md">
                Transform your ideas into professional
                emails, creative articles, notes and
                summaries with the help of AI.
              </p>

              <div className="flex flex-wrap gap-2 mt-6">
                <span className="px-3 py-1.5 rounded-full bg-white/15 text-sm">
                  📝 Smart Writing
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/15 text-sm">
                  🎨 Multiple Tones
                </span>
              </div>

              <div className="mt-9 flex items-center justify-between">
                <span className="font-semibold">Start creating</span>
                <span className="w-11 h-11 rounded-full bg-white text-purple-700 flex items-center justify-center text-xl group-hover:translate-x-2 transition">
                  →
                </span>
              </div>
            </div>
          </div>

          {/* TRANSLATION CARD */}
          <div
            onClick={() => navigate("/translate")}
            className="group cursor-pointer relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-cyan-600 to-teal-600 p-8 sm:p-10 text-white shadow-xl shadow-cyan-200 hover:-translate-y-2 hover:shadow-2xl transition duration-300"
          >
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-white/10 rounded-full blur-2xl" />

            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mb-7 text-4xl">
                🌍
              </div>

              <p className="text-cyan-200 text-sm font-semibold tracking-wider uppercase">
                Break the barrier
              </p>
              <h3 className="text-3xl font-bold mt-3">
                Translation
              </h3>
              <p className="text-cyan-100 leading-7 mt-4 max-w-md">
                Translate text or voice between 20 languages
                instantly. Speak in one language, get results
                in another.
              </p>

              <div className="flex flex-wrap gap-2 mt-6">
                <span className="px-3 py-1.5 rounded-full bg-white/15 text-sm">
                  🌐 20 Languages
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/15 text-sm">
                  🎙 Voice Input
                </span>
              </div>

              <div className="mt-9 flex items-center justify-between">
                <span className="font-semibold">Start translating</span>
                <span className="w-11 h-11 rounded-full bg-white text-cyan-700 flex items-center justify-center text-xl group-hover:translate-x-2 transition">
                  →
                </span>
              </div>
            </div>
          </div>

        </div>

      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 py-14">
        <div className="rounded-3xl bg-white border border-indigo-100 shadow-sm p-8 sm:p-12">

          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">
              Express yourself in 3 simple steps
            </h2>
            <p className="text-gray-500 mt-3">
              Creating content has never been easier.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 text-center">

            <div>
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-2xl font-bold">
                1
              </div>
              <h3 className="font-bold text-gray-800 mt-4">
                Choose your tool
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Speech to Text, AI Content, or Translation.
              </p>
            </div>

            <div>
              <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center text-2xl font-bold">
                2
              </div>
              <h3 className="font-bold text-gray-800 mt-4">
                Add your thoughts
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Speak or type your ideas and let AI help you.
              </p>
            </div>

            <div>
              <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center text-2xl font-bold">
                3
              </div>
              <h3 className="font-bold text-gray-800 mt-4">
                Create and save
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Edit, copy and save your final content.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* CTA BAND */}
      <section className="max-w-7xl mx-auto px-6 pb-14">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-violet-700 to-purple-800 p-8 sm:p-12 text-white text-center shadow-xl shadow-indigo-200">

          <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />

          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold">
              Ready to find your voice?
            </h2>
            <p className="text-indigo-100 mt-4 max-w-2xl mx-auto">
              Turn speech into writing, writing into magic,
              and any language into yours. Start with a
              single click.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <button
                onClick={() => navigate("/speech-to-text")}
                className="px-7 py-3.5 rounded-xl bg-white text-indigo-700 font-semibold shadow-md hover:shadow-xl hover:-translate-y-0.5 transition"
              >
                🎙️ Start Speaking
              </button>

              <button
                onClick={() => navigate("/ai-content")}
                className="px-7 py-3.5 rounded-xl bg-white/15 border border-white/30 text-white font-semibold hover:bg-white/25 transition"
              >
                ✨ Generate Content
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-12 bg-gradient-to-r from-indigo-950 via-violet-950 to-purple-950 text-white">

        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">

          <div>
            <h2 className="text-2xl font-extrabold">
              Speak<span className="text-violet-400">.</span>AI
            </h2>
            <p className="text-indigo-200 text-sm mt-1">
              Your thoughts, beautifully expressed.
            </p>
          </div>

          <p className="text-sm text-indigo-200 text-center">
            © 2026 Speak.AI. All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  );
}

export default Home;