
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const Profile = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("Overview");

  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [actionLoading, setActionLoading] = useState("");

  // Fetch profile and history
  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileResponse = await api.get("/user/profile");
        setUser(profileResponse.data.user);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to fetch profile"
        );
      } finally {
        setLoading(false);
      }

      try {
        const historyResponse = await api.get("/history");

        const data = historyResponse.data;

        const historyItems = Array.isArray(data)
          ? data
          : data.history || data.items || data.data || [];

        setHistory(historyItems);
      } catch (err) {
        console.error("History error:", err);
        setMessage("Unable to load history. Please try again.");
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchData();
  }, []);

  // Statistics
  const stats = useMemo(() => {
    const speechCount = history.filter(
      (item) => item.type === "speech"
    ).length;

    const generatedCount = history.filter(
      (item) => item.type === "generated"
    ).length;

    return {
      speech: speechCount,
      generated: generatedCount,
      saved: history.length,
      total: history.length,
    };
  }, [history]);

  // Sort history by latest date
  const sortedHistory = useMemo(() => {
    return [...history].sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [history]);

  // Copy content
  const handleCopy = async (content) => {
    try {
      await navigator.clipboard.writeText(content || "");
      setMessage("Content copied successfully!");
    } catch {
      setMessage("Unable to copy content.");
    }
  };

  // Delete history item
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }

    try {
      setActionLoading(id);

      await api.delete(`/history/${id}`);

      setHistory((prev) =>
        prev.filter((item) => (item._id || item.id) !== id)
      );

      if (
        selectedItem &&
        (selectedItem._id || selectedItem.id) === id
      ) {
        setSelectedItem(null);
      }

      setMessage("Item deleted successfully!");
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to delete item."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Regenerate AI generated content
  const handleRegenerate = async (item) => {
    const id = item._id || item.id;

    if (!item.inputText || !item.format || !item.tone) {
      setMessage("Required content details are missing.");
      return;
    }

    try {
      setActionLoading(id);

      const response = await api.post("/content/regenerate", {
        inputText: item.inputText,
        format: item.format,
        tone: item.tone,
        previousOutput: item.outputText,
      });

      const newOutput = response.data.result;

      if (!newOutput) {
        throw new Error("No regenerated content received.");
      }

      await api.put(`/history/${id}`, {
        outputText: newOutput,
      });

      setHistory((prev) =>
        prev.map((historyItem) =>
          (historyItem._id || historyItem.id) === id
            ? { ...historyItem, outputText: newOutput }
            : historyItem
        )
      );

      setSelectedItem((prev) =>
        prev && (prev._id || prev.id) === id
          ? { ...prev, outputText: newOutput }
          : prev
      );

      setMessage("Content regenerated successfully!");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Unable to regenerate content."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login");
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to logout."
      );
    }
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date || isNaN(new Date(date).getTime())) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const menuItems = [
    { name: "Overview", icon: "⌂" },
    { name: "History", icon: "◷" },
    { name: "Saved", icon: "♡" },
    { name: "Activity", icon: "↗" },
    { name: "Settings", icon: "⚙" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EFEDFA]">
        <p className="text-purple-700 font-semibold">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EFEDFA]">
        <div className="bg-white p-8 rounded-2xl shadow text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => navigate("/login")}
            className="bg-purple-700 text-white px-5 py-2 rounded-lg"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Reusable history card
  const HistoryCard = ({ item }) => {
    const id = item._id || item.id;
    const isSpeech = item.type === "speech";

    return (
      <div className="bg-white border border-purple-100 rounded-2xl p-5 hover:shadow-md transition">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

          <div className="flex gap-3">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-xl">
              {isSpeech ? "🎙" : "✦"}
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">
                {item.title || (isSpeech ? "Speech Transcription" : "AI Content")}
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                {isSpeech ? "Speech to Text" : `${item.format || "Generated content"} • ${item.tone || ""}`}
              </p>

              <p className="text-xs text-gray-400 mt-1">
                {formatDate(item.createdAt)}
              </p>
            </div>
          </div>

          <span className="text-xs bg-purple-50 text-purple-700 px-3 py-1 rounded-full w-fit">
            {isSpeech ? "Transcription" : "Generated"}
          </span>
        </div>

        <p className="text-sm text-gray-600 mt-4 line-clamp-2 whitespace-pre-wrap">
          {item.outputText || "No content available"}
        </p>

        <div className="flex flex-wrap gap-2 mt-5">
          <button
            onClick={() => setSelectedItem(item)}
            className="text-sm px-3 py-2 rounded-lg bg-purple-100 text-purple-700 hover:bg-purple-200"
          >
            View
          </button>

          <button
            onClick={() => handleCopy(item.outputText)}
            className="text-sm px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            Copy
          </button>

          {!isSpeech && (
            <button
              disabled={actionLoading === id}
              onClick={() => handleRegenerate(item)}
              className="text-sm px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
            >
              {actionLoading === id ? "Regenerating..." : "Regenerate"}
            </button>
          )}

          <button
            disabled={actionLoading === id}
            onClick={() => handleDelete(id)}
            className="text-sm px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    );
  };

  const renderOverview = () => (
    <>
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-700 via-violet-700 to-purple-800 rounded-3xl p-7 sm:p-9 text-white">
        <p className="text-purple-200 text-sm">Your Speak.AI account</p>

        <h1 className="text-2xl sm:text-3xl font-bold mt-2">
          Welcome back, {user?.username}!
        </h1>

        <p className="text-purple-100 mt-2 text-sm">
          Manage your profile and explore your content activity.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-7">
        {[
          {
            title: "Total History",
            count: stats.total,
            icon: "▤",
          },
          {
            title: "Transcriptions",
            count: stats.speech,
            icon: "🎙",
          },
          {
            title: "Generated Content",
            count: stats.generated,
            icon: "✦",
          },
          {
            title: "Saved Items",
            count: stats.saved,
            icon: "♡",
          },
        ].map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm"
          >
            <div className="flex justify-between items-center">
              <p className="text-gray-500 text-sm">{stat.title}</p>
              <span className="text-xl text-purple-600">
                {stat.icon}
              </span>
            </div>

            <h2 className="text-3xl font-bold text-gray-800 mt-3">
              {stat.count}
            </h2>
          </div>
        ))}
      </div>

      {/* User details */}
      <div className="bg-white rounded-2xl p-6 mt-7 border border-purple-100">
        <h2 className="font-bold text-lg text-gray-800 mb-5">
          Personal Information
        </h2>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <p className="text-xs text-gray-400 mb-1">Username</p>
            <p className="text-gray-800 font-medium">
              {user?.username}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1">Email Address</p>
            <p className="text-gray-800 font-medium break-all">
              {user?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Recent history */}
      <div className="mt-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            Recent History
          </h2>

          <button
            onClick={() => setActiveTab("History")}
            className="text-purple-700 text-sm font-semibold hover:underline"
          >
            View all
          </button>
        </div>

        {historyLoading ? (
          <p className="text-gray-500">Loading history...</p>
        ) : sortedHistory.length === 0 ? (
          <EmptyState text="Your recent content will appear here." />
        ) : (
          <div className="grid gap-4">
            {sortedHistory.slice(0, 3).map((item) => (
              <HistoryCard key={item._id || item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </>
  );

  const EmptyState = ({ text }) => (
    <div className="bg-white rounded-2xl border border-dashed border-purple-200 p-10 text-center">
      <div className="text-4xl mb-3">▤</div>
      <p className="text-gray-500 text-sm">{text}</p>
    </div>
  );

  const renderHistory = () => (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">
        My History
      </h1>

      <p className="text-gray-500 text-sm mt-1 mb-6">
        All your saved speech transcriptions and AI-generated content.
      </p>

      {historyLoading ? (
        <p className="text-gray-500">Loading history...</p>
      ) : sortedHistory.length === 0 ? (
        <EmptyState text="No saved history found. Save your content to see it here." />
      ) : (
        <div className="grid gap-4">
          {sortedHistory.map((item) => (
            <HistoryCard key={item._id || item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );

  const renderSaved = () => (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">
        Saved Content
      </h1>

      <p className="text-gray-500 text-sm mt-1 mb-6">
        Your content saved from Speak.AI.
      </p>

      {historyLoading ? (
        <p className="text-gray-500">Loading saved content...</p>
      ) : history.length === 0 ? (
        <EmptyState text="You haven't saved any content yet." />
      ) : (
        <div className="grid gap-4">
          {sortedHistory.map((item) => (
            <HistoryCard key={item._id || item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );

  const renderActivity = () => (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">
        Recent Activity
      </h1>

      <p className="text-gray-500 text-sm mt-1 mb-6">
        Your recent saved content activity.
      </p>

      {historyLoading ? (
        <p className="text-gray-500">Loading activity...</p>
      ) : sortedHistory.length === 0 ? (
        <EmptyState text="Your activity will appear here." />
      ) : (
        <div className="bg-white rounded-2xl border border-purple-100 p-5">
          {sortedHistory.map((item, index) => (
            <div
              key={item._id || item.id}
              className="flex gap-4 py-4 border-b last:border-0 border-gray-100"
            >
              <div className="w-10 h-10 shrink-0 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center">
                {item.type === "speech" ? "🎙" : "✦"}
              </div>

              <div className="flex-1">
                <p className="font-medium text-gray-800 text-sm">
                  {item.type === "speech"
                    ? "Speech transcription saved"
                    : "AI content saved"}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {item.title || "Untitled content"}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  {formatDate(item.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelectedItem(item)}
                className="text-purple-700 text-sm font-medium"
              >
                View
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSettings = () => (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">
        Account Settings
      </h1>

      <p className="text-gray-500 text-sm mt-1 mb-6">
        Manage your Speak.AI account.
      </p>

      <div className="bg-white rounded-2xl p-6 border border-purple-100">
        <div className="flex items-center gap-4 mb-7">
          <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-2xl font-bold">
            {user?.username?.charAt(0)?.toUpperCase()}
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              {user?.username}
            </h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs text-gray-400 mb-1">Username</p>
            <p className="text-gray-800 font-medium">
              {user?.username}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1">Email</p>
            <p className="text-gray-800 font-medium break-all">
              {user?.email}
            </p>
          </div>
        </div>

        <hr className="my-7 border-gray-100" />

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 px-5 py-3 rounded-xl font-semibold text-sm transition"
        >
          ↪ Logout
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "History":
        return renderHistory();
      case "Saved":
        return renderSaved();
      case "Activity":
        return renderActivity();
      case "Settings":
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-[#EFEDFA] flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-purple-100 md:min-h-screen md:sticky md:top-0 md:h-screen flex flex-col">

        <div className="p-6 border-b border-purple-100">
          <h1 className="text-2xl font-bold text-purple-800">
            Speak<span className="text-indigo-500">.AI</span>
          </h1>

          <p className="text-xs text-gray-400 mt-1">
            Your personal workspace
          </p>
        </div>

        <div className="p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-lg">
            {user?.username?.charAt(0)?.toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-gray-800 truncate">
              {user?.username}
            </p>

            <p className="text-xs text-gray-400 truncate">
              {user?.email}
            </p>
          </div>
        </div>

        <nav className="px-4 py-3 flex flex-row md:flex-col gap-2 overflow-x-auto">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                setActiveTab(item.name);
                setMessage("");
              }}
              className={`flex shrink-0 items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === item.name
                  ? "bg-purple-100 text-purple-800"
                  : "text-gray-500 hover:bg-purple-50 hover:text-purple-700"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-5 hidden md:block">
          <div className="bg-gradient-to-br from-indigo-700 to-purple-800 rounded-2xl p-4 text-white">
            <p className="font-semibold text-sm">
              Speak.AI
            </p>
            <p className="text-xs text-purple-200 mt-1">
              Turn your voice into powerful content.
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 sm:p-7 lg:p-10">

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-7">
          <div>
            <p className="text-xs text-purple-600 font-semibold uppercase tracking-wider">
              Account Dashboard
            </p>

            <h2 className="text-xl font-bold text-gray-800 mt-1">
              {activeTab}
            </h2>
          </div>

          <button
            onClick={() => navigate("/home")}
            className="bg-white border border-purple-200 text-purple-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-purple-50"
          >
            ← Back to Dashboard
          </button>
        </div>

        {message && (
          <div className="mb-5 p-3 rounded-xl bg-purple-100 text-purple-800 text-sm flex justify-between gap-3">
            <span>{message}</span>
            <button onClick={() => setMessage("")}>✕</button>
          </div>
        )}

        {renderContent()}
      </main>

      {/* View content modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start gap-3 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {selectedItem.title || "Saved Content"}
                </h2>

                <p className="text-xs text-gray-400 mt-1">
                  {formatDate(selectedItem.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                className="text-gray-500 hover:text-gray-800 text-xl"
              >
                ✕
              </button>
            </div>

            {selectedItem.inputText && (
              <div className="mb-5">
                <p className="font-semibold text-sm text-purple-700 mb-2">
                  Original Input
                </p>

                <div className="bg-purple-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap">
                  {selectedItem.inputText}
                </div>
              </div>
            )}

            <div>
              <p className="font-semibold text-sm text-purple-700 mb-2">
                {selectedItem.type === "speech"
                  ? "Transcription"
                  : "Generated Content"}
              </p>

              <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap">
                {selectedItem.outputText || "No content available"}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <button
                onClick={() => handleCopy(selectedItem.outputText)}
                className="bg-purple-700 text-white px-5 py-2.5 rounded-xl text-sm"
              >
                Copy Content
              </button>

              <button
                onClick={() => setSelectedItem(null)}
                className="bg-gray-100 text-gray-700 px-5 py-2.5 rounded-xl text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
