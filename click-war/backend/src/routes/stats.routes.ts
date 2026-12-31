
import { Router } from "express";
import type { Pool } from "pg";
import type { RedisClientType } from "redis";

export function createStatsRouter(
  pool: Pool,
  redis: RedisClientType
) {
  const router = Router();

  // Global click statistics with Redis caching
  router.get("/stats", async (_req, res) => {
    try {
      const cacheKey = "clickwar:stats";

      // 1. Check Redis first
      const cachedData = await redis.get(cacheKey);

      if (cachedData) {
        res.setHeader("X-Cache", "HIT");
        return res.json(JSON.parse(cachedData));
      }

      // 2. Cache miss: query PostgreSQL
      const result = await pool.query(`
        SELECT COUNT(*)::int AS total_clicks
        FROM clicks
      `);

      const stats = {
        totalClicks: result.rows[0].total_clicks,
      };

      // 3. Store result in Redis for 30 seconds
      await redis.set(cacheKey, JSON.stringify(stats), {
        EX: 30,
      });

      res.setHeader("X-Cache", "MISS");
      return res.json(stats);

    } catch (error) {
      console.error("Stats error:", error);
      return res.status(500).json({
        message: "Failed to fetch statistics",
      });
    }
  });

  // Leaderboard remains directly connected to PostgreSQL
  router.get("/leaderboard", async (_req, res) => {
    try {
      const result = await pool.query(`
        SELECT
          u.id,
          u.name,
          COUNT(c.id)::int AS total_clicks
        FROM users u
        LEFT JOIN clicks c ON c.user_id = u.id
        GROUP BY u.id, u.name
        ORDER BY total_clicks DESC, u.name ASC
        LIMIT 10
      `);

      res.json({ leaderboard: result.rows });
    } catch (error) {
      console.error("Leaderboard error:", error);
      res.status(500).json({
        message: "Failed to fetch leaderboard",
      });
    }
  });

  return router;
}
