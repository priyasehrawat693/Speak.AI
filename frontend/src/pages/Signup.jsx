
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Signup() {

  const navigate = useNavigate();

  // Store form data
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData({...formData,[name]: value});
  }


  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.username.trim() ||
        !formData.email.trim() ||
        !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/auth/register",
        formData
      );

      setMessage(response.data.message);

      // Clear form
      setFormData({
        username: "",
        email: "",
        password: ""
      });

      // Go to login after a short delay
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

      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-800 p-14 flex-col justify-between text-white">

        <div className="absolute -top-32 -right-20 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-indigo-300/20 rounded-full blur-3xl"></div>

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

          <div className="grid grid-cols-2 gap-4 mt-10">

            <div className="bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-3">🎙️</div>
              <h3 className="font-semibold">Voice to Text</h3>
              <p className="text-sm text-indigo-200 mt-1">
                Speak your thoughts naturally.
              </p>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-3">✍️</div>
              <h3 className="font-semibold">AI Writing</h3>
              <p className="text-sm text-indigo-200 mt-1">
                Create content with AI.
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


          {/* Success and Error Messages */}
          {message && (
            <p className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm">
              {message}
            </p>
          )}

          {error && (
            <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
              {error}
            </p>
          )}


          {/* Signup Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Username
              </label>

              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-400"
              />
            </div>


            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-400"
              />
            </div>


            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-400"
              />

              <p className="text-xs text-gray-400 mt-2">
                Use at least 8 characters.
              </p>
            </div>


            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating account..." : "Create Account →"}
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
