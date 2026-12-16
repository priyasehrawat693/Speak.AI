import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef(null);

  // Fetch logged-in user
  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await api.get("/user/profile");
        setUser(response.data.user || response.data);
      } catch (error) {
        if (error.response?.status === 401) {
          navigate("/login");
        }
      }
    }
    fetchProfile();
  }, [navigate]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close menus when route changes
  useEffect(() => {
    setProfileOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  // Logout
  async function handleLogout() {
    try {
      setLoading(true);
      await api.post("/auth/logout");
      navigate("/login");
    } catch (error) {
      console.log("Logout error:", error);
    } finally {
      setLoading(false);
    }
  }

  const username = user?.username || "Creator";

  const navLinks = [
    { name: "Speech to Text", path: "/speech-to-text", icon: "🎙" },
    { name: "AI Content", path: "/ai-content", icon: "✨" },
    { name: "Translate", path: "/translate", icon: "🌍" },
    { name: "History", path: "/profile", icon: "🕘" },
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">

        {/* Logo */}
        <div
          onClick={() => navigate("/home")}
          className="cursor-pointer shrink-0"
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-indigo-700">
            Speak<span className="text-violet-500">.</span>AI
          </h1>
          <p className="hidden sm:block text-xs text-gray-500 tracking-wide">
            Your thoughts, beautifully expressed.
          </p>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-indigo-100 text-indigo-800"
                    : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                <span className="mr-1.5">{link.icon}</span>
                {link.name}
              </button>
            );
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">

          {/* Welcome text (desktop) */}
          <div className="hidden xl:block text-right">
            <p className="text-xs text-gray-500">Welcome back,</p>
            <p className="text-sm font-bold text-gray-800">{username}</p>
          </div>

          {/* Profile dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-lg shadow-md hover:shadow-lg transition flex items-center justify-center"
            >
              {username.charAt(0).toUpperCase()}
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-14 w-60 bg-white rounded-2xl shadow-xl border border-gray-100 p-2">

                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="font-bold text-gray-800">{username}</p>
                  <p className="text-xs text-gray-500 break-all">
                    {user?.email || ""}
                  </p>
                </div>

                <button
                  onClick={() => navigate("/profile")}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 rounded-xl transition"
                >
                  <span>👤</span>
                  My Profile
                </button>

                <button
                  onClick={() => navigate("/profile")}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 rounded-xl transition"
                >
                  <span>🕘</span>
                  History
                </button>

                <div className="border-t border-gray-100 my-1"></div>

                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 rounded-xl transition disabled:opacity-50"
                >
                  <span>↪</span>
                  {loading ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-xl"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Nav Links */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-indigo-100 bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-indigo-100 text-indigo-800"
                    : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                <span>{link.icon}</span>
                {link.name}
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
}

export default Navbar;