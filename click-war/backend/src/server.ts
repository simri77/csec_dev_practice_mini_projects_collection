
import "dotenv/config";

import express from "express";
import { Pool } from "pg";
import { createClient } from "redis";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";

import { createAuthRouter } from "./routes/auth.routes.js";
import { createClickRouter } from "./routes/click.routes.js";
import { createStatsRouter } from "./routes/stats.routes.js";

import {
  requireAuth,
  requireRole,
} from "./middleware/auth.middleware.js";

import { csrfProtection } from "./middleware/csrf.middleware.js";

const app = express();
const PORT = Number(process.env.PORT || 3000);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const redis = createClient({
  url: process.env.REDIS_URL,
});

const frontendOrigin =
  process.env.FRONTEND_URL || "http://localhost:5174";

redis.on("error", (error) => {
  console.error("Redis error:", error);
});

app.use(helmet());

app.use(cors({
  origin: frontendOrigin,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Token"],
}));

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Authentication routes
app.use("/auth", createAuthRouter(redis, pool));

// Protect state-changing API requests
app.use("/api", csrfProtection);

// Application routes
app.use("/api/click", createClickRouter(pool, redis));
app.use("/api", createStatsRouter(pool, redis));

// Health check
app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    await redis.ping();

    res.json({
      status: "healthy",
      services: {
        api: "running",
        database: "connected",
        redis: "connected",
      },
    });
  } catch (error) {
    console.error(error);

    res.status(503).json({
      status: "unhealthy",
    });
  }
});

// Protected user route
app.get("/api/me", requireAuth, (req, res) => {
  res.json({
    message: "Authenticated successfully",
    user: req.user,
  });
});

// Protected admin route
app.get(
  "/api/admin",
  requireAuth,
  requireRole("admin"),
  (req, res) => {
    res.json({
      message: "Welcome to the admin area",
      user: req.user,
    });
  }
);

async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("PostgreSQL connected");

    await redis.connect();
    console.log("Redis connected");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
