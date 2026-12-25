import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import pool, { initDb } from "./db.js";
import userRoutes from "./routes/userRoutes.js";
import scrapeRoutes from "./routes/Scrape.js";
import hashtagRoutes from "./routes/hashtagRoutes.js";
import leadsRoutes from "./routes/leads.js";
import validatorRoutes from "./routes/validatorRoutes.js";
import emailSettings from "./routes/emailSettings.js";
import gmailRoutes from "./routes/gmailRoutes.js";
import sequenceRoutes from "./routes/sequenceRoutes.js";
import dashboardRoute from "./routes/dashboardRoute.js";
import exportRoutes from "./routes/exportRoute.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const ALLOWED_ORIGINS = (
  process.env.FRONTEND_URL || "https://lead-gen-ai-fyp.vercel.app,http://localhost:8080"
)
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(
  cors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

// Health check
app.get("/ping", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "connected" });
  } catch {
    res.status(503).json({ ok: false, db: "disconnected" });
  }
});

// Core routes
app.use("/", scrapeRoutes);
app.use(leadsRoutes);

// API routes
app.use("/api", userRoutes);
app.use("/api/hashtags", hashtagRoutes);
app.use("/api", emailSettings);
app.use("/api", gmailRoutes);
app.use("/api", sequenceRoutes);
app.use("/api", dashboardRoute);
app.use("/api", validatorRoutes);
app.use("/api", exportRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error("🔥 Unhandled server error:", err.message);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

// Initialize DB tables and start server
initDb()
  .then(() => console.log("✅ PostgreSQL tables verified"))
  .catch((err) => console.warn("⚠️ PostgreSQL init warning:", err.message))
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  });
