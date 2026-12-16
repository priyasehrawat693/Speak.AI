import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const styleTags = `
  @keyframes floaty {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-12px); }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .animate-floaty { animation: floaty 5s ease-in-out infinite; }
  .spinner { animation: spin 0.9s linear infinite; }
`;

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Password rule checks
  const passwordChecks = {
    length: formData.password.length >= 8,
    hasLetter: /[A-Za-z]/.test(formData.password),
    hasNumber: /\d/.test(formData.password),
  };

  const passwordStrength = (() => {
    const p = formData.password;
    if (!p) return { label: "", level: 0, color: "" };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Za-z]/.test(p) && /\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) score++;
    if (score <= 1) return { label: "Weak", level: 1, color: "bg-red-500" };
    if (score === 2) return { label: "Fair", level: 2, color: "bg-yellow-500" };
    return { label: "Strong", level: 3, color: "bg-green-500" };
  })();

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    // Validation
    if (!formData.username.trim()) {
      setError("Please enter a username.");
      return;
    }
    if (formData.username.trim().length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }
    if (!formData.email.trim()) {
      setError("Please enter an email address.");
      return;
    }
    if (!isValidEmail(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!formData.password) {
      setError("Please create a password.");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setMessage(response.data.message || "Account created successfully!");

      // Clear form
      setFormData({
        username: "",
        email: "",
        password: ""
      });

      // Redirect after short delay
      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-[#f8f8ff]">
      <style>{styleTags}</style>

      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-800 p-14 flex-col justify-between text-white">

        <div className="absolute -top-32 -right-20 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-indigo-300/20 rounded-full blur-3xl" />

        {/* Decorative ring */}
        <div className="absolute top-1/2 -translate-y-1/2 -right-24 w-72 h-72 rounded-full border border-white/10 animate-floaty" />

        <div className="relative z-10">
          <h1 className="text-3xl font-bold tracking-tight">
            Speak<span className="text-purple-300">.</span>AI
          </h1>
          <p className="text-indigo-200 text-sm mt-1">
            Your thoughts, beautifully expressed.
          </p>
        </div>

        <div className="relative z-10 max-w-lg">

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm mb-8">
            ✨ Your AI-powered writing companion
          </div>

          <h2 className="text-5xl font-bold leading-tight">
            Turn your
            <span className="block text-purple-200">
              voice into
            </span>
            something amazing.
          </h2>

          <p className="text-indigo-100 text-lg mt-6 leading-8">
            Speak naturally, create effortlessly, and
            transform your ideas into meaningful content
            with the power of AI.
          </p>

          <div className="grid grid-cols-3 gap-3 mt-10">

            <div className="bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">🎙️</div>
              <h3 className="font-semibold text-sm">Voice to Text</h3>
              <p className="text-xs text-indigo-200 mt-1">
                Speak your thoughts.
              </p>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">✨</div>
              <h3 className="font-semibold text-sm">AI Writing</h3>
              <p className="text-xs text-indigo-200 mt-1">
                Create with AI.
              </p>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">🌍</div>
              <h3 className="font-semibold text-sm">Translation</h3>
              <p className="text-xs text-indigo-200 mt-1">
                20+ languages.
              </p>
            </div>

          </div>
        </div>

        <p className="relative z-10 text-sm text-indigo-200">
          © 2026 Speak.AI. All rights reserved.
        </p>
      </div>


      {/* RIGHT SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-md">

          <div className="lg:hidden text-center mb-10">
            <h1 className="text-3xl font-bold text-indigo-700">
              Speak<span className="text-violet-500">.</span>AI
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              Your thoughts, beautifully expressed.
            </p>
          </div>

          <div className="mb-8">
            <p className="text-sm font-semibold text-indigo-600 mb-3">
              GET STARTED FOR FREE
            </p>

            <h2 className="text-4xl font-bold text-gray-900 tracking-tight">
              Create your account
            </h2>

            <p className="text-gray-500 mt-3">
              Join Speak.AI and bring your ideas to life.
            </p>
          </div>

          {/* Success message */}
          {message && (
            <div className="flex items-start gap-2 bg-green-50 border border-green-200 text-green-700 p-3 rounded-xl mb-4 text-sm">
              <span className="shrink-0">✅</span>
              <span>{message}</span>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl mb-4 text-sm">
              <span className="shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Signup Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Username
              </label>

              <input
                id="username"
                type="text"
                name="username"
                autoComplete="username"
                value={formData.username}
                onChange={handleChange}
                disabled={loading}
                placeholder="Enter your username"
                className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-400 disabled:opacity-60"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-400 disabled:opacity-60"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="Create a strong password"
                  className="w-full px-4 py-3.5 pr-12 bg-white border border-gray-200 rounded-xl outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-400 disabled:opacity-60"
                />

                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600 transition text-lg"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>

              {/* Strength bar */}
              {formData.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${passwordStrength.color}`}
                      style={{ width: `${(passwordStrength.level / 3) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 font-medium w-12 text-right">
                    {passwordStrength.label}
                  </span>
                </div>
              )}

              {/* Password rules checklist */}
              <ul className="mt-2 space-y-1 text-xs">
                <li className={passwordChecks.length ? "text-green-600" : "text-gray-400"}>
                  {passwordChecks.length ? "✓" : "•"} At least 8 characters
                </li>
                <li className={passwordChecks.hasLetter ? "text-green-600" : "text-gray-400"}>
                  {passwordChecks.hasLetter ? "✓" : "•"} Contains a letter
                </li>
                <li className={passwordChecks.hasNumber ? "text-green-600" : "text-gray-400"}>
                  {passwordChecks.hasNumber ? "✓" : "•"} Contains a number
                </li>
              </ul>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="spinner inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full" />
                  Creating account...
                </>
              ) : (
                <>Create Account →</>
              )}
            </button>

          </form>

          <p className="text-center text-gray-500 text-sm mt-8">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-indigo-600 font-bold hover:text-violet-700 transition"
            >
              Sign in
            </Link>
          </p>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            🔒 Your information is kept secure.
          </div>

        </div>
      </div>

    </div>
  );
}

export default Signup;