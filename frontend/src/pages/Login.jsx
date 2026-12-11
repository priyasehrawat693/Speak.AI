
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {

  // Store form data
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  // Handle input changes
  function handleChange(e) {
    const name = e.target.name;
    const value = e.target.value;

    setFormData({
      ...formData,
      [name]: value
    });
  }


  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", formData);

      console.log(response.data);

     
      navigate("/home");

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

        {/* Decorative circles */}
        <div className="absolute -top-32 -right-20 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-indigo-300/20 rounded-full blur-3xl"></div>

        {/* Logo */}
        <div className="relative z-10">
          <h1 className="text-3xl font-bold tracking-tight">
            Speak<span className="text-purple-300">.</span>AI
          </h1>

          <p className="text-indigo-200 text-sm mt-1">
            Your thoughts, beautifully expressed.
          </p>
        </div>

        {/* Main content */}
        <div className="relative z-10 max-w-lg">

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm mb-8">
            ✨ Welcome back to Speak.AI
          </div>

          <h2 className="text-5xl font-bold leading-tight">
            Your ideas
            <span className="block text-purple-200">
              deserve to
            </span>
            be heard.
          </h2>

          <p className="text-indigo-100 text-lg mt-6 leading-8">
            Continue where you left off. Turn your
            thoughts into words and let AI help you
            express them better.
          </p>

          {/* Decorative content card */}
          <div className="mt-10 bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl p-6">

            <p className="text-sm text-indigo-200">
              YOUR CREATIVE SPACE
            </p>

            <h3 className="text-xl font-semibold mt-3">
              Think it. Speak it. Create it.
            </h3>

            <div className="flex gap-3 mt-5">
              <span className="bg-white/15 rounded-full px-4 py-2 text-sm">
                🎙️ Voice
              </span>

              <span className="bg-white/15 rounded-full px-4 py-2 text-sm">
                ✍️ Writing
              </span>

              <span className="bg-white/15 rounded-full px-4 py-2 text-sm">
                ✨ AI
              </span>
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

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-10">
            <h1 className="text-3xl font-bold text-indigo-700">
              Speak<span className="text-violet-500">.</span>AI
            </h1>

            <p className="text-gray-500 text-sm mt-2">
              Your thoughts, beautifully expressed.
            </p>
          </div>


          {/* Heading */}
          <div className="mb-10">

            <p className="text-sm font-semibold text-indigo-600 mb-3">
              WELCOME BACK
            </p>

            <h2 className="text-4xl font-bold text-gray-900 tracking-tight">
              Sign in to your account
            </h2>

            <p className="text-gray-500 mt-3">
              Your creative workspace is waiting for you.
            </p>

          </div>


          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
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
  

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Password
                </label>

                <button
                  type="button"
                  className="text-xs text-indigo-600 font-semibold hover:text-violet-700"
                >
                  Forgot password?
                </button>
              </div>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-400"
              />
            </div>


            {/* Remember me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 accent-indigo-600"
              />

              <label
                htmlFor="remember"
                className="text-sm text-gray-500"
              >
                Remember me
              </label>
            </div>


            {/* Error message */}
            {error && (
              <p className="text-red-500 text-sm">
                {error}
              </p>
            )}


            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-200 hover:-translate-y-0.5 transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Sign In →"}
            </button>

          </form>


          {/* Signup link */}
          <p className="text-center text-gray-500 text-sm mt-8">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-indigo-600 font-bold hover:text-violet-700 transition"
            >
              Create account
            </Link>
          </p>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <span>🔒</span>
            Secure login to your workspace.
          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;
