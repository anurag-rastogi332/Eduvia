import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/authRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";
import evaluatorRoutes from "./routes/evaluatorRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(fileURLToPath(new URL("./uploads/", import.meta.url))));
app.get("/api/health", (req, res) => res.json({ status: "ok", name: "Eduvia API" }));
app.use("/api/auth", authRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/evaluator", evaluatorRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Something went wrong." });
});
export default app;
