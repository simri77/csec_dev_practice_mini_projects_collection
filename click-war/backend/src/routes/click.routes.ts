
import { Router } from "express";
import type { Pool } from "pg";
import { requireAuth } from "../middleware/auth.middleware.js";
import type { RedisClientType } from "redis";

export function createClickRouter(
  pool: Pool,
  redis: RedisClientType
) {
  const router = Router();

  router.post("/", requireAuth, async (req, res) => {
    try {
      const userId = req.user!.id;

      // Save this click.
      await pool.query(
        "INSERT INTO clicks (user_id) VALUES ($1)",
        [userId]
      );
      await redis.del("clickwar:stats");

      // Get the user's total clicks.
      const userResult = await pool.query(
        "SELECT COUNT(*)::int AS total FROM clicks WHERE user_id = $1",
        [userId]
      );

      // Get the global total.
      const globalResult = await pool.query(
        "SELECT COUNT(*)::int AS total FROM clicks"
      );

      res.status(201).json({
        message: "Click recorded!",
        userClicks: userResult.rows[0].total,
        globalClicks: globalResult.rows[0].total,
      });
    } catch (error) {
      console.error("Click error:", error);
      res.status(500).json({ message: "Failed to record click" });
    }
  });

  return router;
}
