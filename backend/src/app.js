const cookieParser = require("cookie-parser");
const express = require("express");
const cors = require("cors");

const authroutes = require("./routes/auth.routes");
const historyRoutes = require("./routes/history.routes");
const contentRoutes = require("./routes/content.routes");
const userRoutes = require("./routes/user.routes");
const speechRoutes = require("./routes/speech.routes") ;
const translateRoutes = require("./routes/translation.routes"); 

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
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
app.use("/api/speech",speechRoutes)
app.use("/api/translate", translateRoutes);

module.exports = app;