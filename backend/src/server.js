const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const quizRoutes = require("./routes/quizzes");
const authRoutes = require("./routes/auth");
const resultRoutes = require("./routes/results");

const app = express();

const port = Number(process.env.PORT) || 4000;
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: corsOrigin
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/quizzes", quizRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/results", resultRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(port, () => {
  console.log(`Backend API running on http://localhost:${port}`);
});
