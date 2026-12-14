import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import profileRoutes from "./routes/profileRoutes.js";
import problemRoutes from "./routes/problemRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";

function parseAllowedOrigins() {
  const raw = process.env.CLIENT_ORIGIN || "http://localhost:5173";
  return raw
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

export function createApp() {
  const app = express();
  const allowedOrigins = parseAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, "");
        if (allowedOrigins.includes("*") || allowedOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    })
  );
  app.use(express.json({ limit: "2mb" }));

  app.get("/", (req, res) => {
    res.json({
      service: "cf-radar-api",
      status: "running",
      health: "/api/health"
    });
  });

  app.get("/api/health", (req, res) => {
    const dbStates = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting"
    };
    res.json({
      ok: true,
      mongoStatus: dbStates[mongoose.connection.readyState] || "unknown",
      mongoError: app.locals.mongoError || null
    });
  });

  const requireDb = (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error:
          app.locals.mongoError ||
          "Database is not connected. Check MONGODB_URI in server/.env and ensure MongoDB is reachable."
      });
    }
    next();
  };

  app.use("/api/profile", requireDb, profileRoutes);
  app.use("/api/problems", requireDb, problemRoutes);
  app.use("/api/analytics", requireDb, analyticsRoutes);

  app.use((err, req, res, next) => {
    console.error("[API Error]", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal server error"
    });
  });

  return app;
}
