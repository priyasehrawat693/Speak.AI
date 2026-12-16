const cookieParser = require("cookie-parser");
const express = require("express");
const cors = require("cors");

const authroutes = require("./routes/auth.routes");
const historyRoutes = require("./routes/history.routes");
const contentRoutes = require("./routes/content.routes");
const userRoutes = require("./routes/user.routes");
const speechRoutes = require("./routes/speech.routes");
const translateRoutes = require("./routes/translation.routes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://speak-ai-wedc-9v5ef3kfl-speak-ai2.vercel.app",
  "https://speak-ai-wedc.vercel.app"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.error("Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({ message: "Speak.AI backend is live!" });
});

app.use("/api/auth", authroutes);
app.use("/api/history", historyRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/user", userRoutes);
app.use("/api/speech", speechRoutes);
app.use("/api/translate", translateRoutes);

module.exports = app;