
import { Router } from "express";
import type { Pool } from "pg";

export function createStatsRouter(pool: Pool) {
  const router = Router();

  // Global click counter
  router.get("/stats", async (_req, res) => {
    try {
      const result = await pool.query(`
        SELECT COUNT(*)::int AS total_clicks
        FROM clicks
      `);

      res.json({
        totalClicks: result.rows[0].total_clicks,
      });
    } catch (error) {
      console.error("Stats error:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Leaderboard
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

      res.json({
        leaderboard: result.rows,
      });
    } catch (error) {
      console.error("Leaderboard error:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  return router;
}
