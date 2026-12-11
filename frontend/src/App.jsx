
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/home";
import SpeechToText from "./pages/SpeechToText";
import AIContent from "./pages/AiContent";
import Profile from "./pages/Profile";

<Route path="/profile" element={<Profile />} />

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/home" element={<Home />} />
      <Route path="/speech-to-text" element={<SpeechToText />} />
      <Route path="/ai-content" element={<AIContent />} />
      <Route path="/profile" element={<Profile />} />
      
    </Routes>
  );
}

export default App;
