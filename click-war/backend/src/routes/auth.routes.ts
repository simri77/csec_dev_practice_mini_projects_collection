
import { Router } from "express";
import { CodeChallengeMethod } from "google-auth-library";
import type { RedisClientType } from "redis";
import type { Pool } from "pg";
import { csrfProtection } from "../middleware/csrf.middleware.js";

import { googleClient, googleConfig } from "../config/google.js";
import {
  generateRandomValue,
  generateCodeChallenge,
} from "../services/oauth.service.js";
import {
  createAccessToken,
  createRefreshToken,
  hashRefreshToken,
  createTokenFamilyId,
} from "../services/token.service.js";


export function createAuthRouter(redis: RedisClientType, pool: Pool) {
  const router = Router();

  // Generate a CSRF token for the frontend
router.get("/csrf", (_req, res) => {
  const csrfToken = generateRandomValue();

  res.cookie("csrf_token", csrfToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 1000,
    path: "/",
  });

  return res.json({ csrfToken });
});

  // Start Google login
  router.get("/google", async (_req, res) => {
    try {
      const state = generateRandomValue();
      const nonce = generateRandomValue();
      const codeVerifier = generateRandomValue();

      const codeChallenge = generateCodeChallenge(codeVerifier);

      const stored = await redis.set(
        `oauth:state:${state}`,
        JSON.stringify({ nonce, codeVerifier }),
        { EX: 300, NX: true }
      );

      if (stored !== "OK") {
        return res.status(503).json({
          message: "Could not initialize login.",
        });
      }

      res.cookie("oauth_state", state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 5 * 60 * 1000,
        path: "/auth/google/callback",
      });

      const authorizationUrl = googleClient.generateAuthUrl({
        access_type: "offline",
        prompt: "select_account",
        scope: googleConfig.scopes,
        state,
        nonce,
        code_challenge: codeChallenge,
        code_challenge_method: CodeChallengeMethod.S256,
      });

      return res.redirect(302, authorizationUrl);
    } catch (error) {
      console.error("Google login initialization failed:", error);
      return res.status(500).json({ message: "Unable to start login." });
    }
  });

  // Google OAuth callback
  router.get("/google/callback", async (req, res) => {
    try {
      const { code, state, error } = req.query;

      const cookieState = req.cookies?.oauth_state;

      res.clearCookie("oauth_state", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/auth/google/callback",
      });



      if (error) {
        return res.status(401).json({ message: "Google login was denied." });
      }

      if (
        typeof code !== "string" ||
        typeof state !== "string" ||
        typeof cookieState !== "string" ||
        state !== cookieState
      ) {
        return res.status(400).json({ message: "Invalid OAuth state." });
      }

      // Atomically retrieve and delete the one-time transaction.
      const transactionData = await redis.getDel(`oauth:state:${state}`);

      if (!transactionData) {
        return res.status(400).json({
          message: "OAuth transaction expired or already used.",
        });
      }

      const transaction = JSON.parse(transactionData) as {
        nonce: string;
        codeVerifier: string;
      };

      // Exchange authorization code using the PKCE verifier.
      const { tokens } = await googleClient.getToken({
        code,
        codeVerifier: transaction.codeVerifier,
      });

      if (!tokens.id_token) {
        return res.status(401).json({ message: "Google ID token missing." });
      }

      // Verify Google's signed identity token.
      const ticket = await googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: googleConfig.clientId,
      });

      const payload = ticket.getPayload();

      if (
        !payload ||
        !payload.sub ||
        !payload.email ||
        payload.email_verified !== true ||
        payload.nonce !== transaction.nonce
      ) {
        return res.status(401).json({
          message: "Google identity verification failed.",
        });
      }

      // Create user or update their Google profile.
      const result = await pool.query(
        `INSERT INTO users (google_sub, email, name)
         VALUES ($1, $2, $3)
         ON CONFLICT (google_sub)
         DO UPDATE SET
           email = EXCLUDED.email,
           name = EXCLUDED.name,
           updated_at = NOW()
         RETURNING id, email, name, role`,
        [
          payload.sub,
          payload.email,
          payload.name || payload.email,
        ]
      );

      const user = result.rows[0];

      // Generate tokens
      const accessToken = await createAccessToken(user);
      const refreshToken = createRefreshToken();

      const tokenHash = hashRefreshToken(refreshToken);
      const familyId = createTokenFamilyId();

      // Save refresh token HASH in PostgreSQL
      await pool.query(
        `INSERT INTO refresh_sessions
   (user_id, family_id, token_hash, expires_at)
   VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
        [user.id, familyId, tokenHash]
      );

      // Send tokens in secure cookies
      const secure = process.env.NODE_ENV === "production";

      res.cookie("access_token", accessToken, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        maxAge: 15 * 60 * 1000,
        path: "/",
      });

      res.cookie("refresh_token", refreshToken, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/auth",
      });

      return res.json({
        message: "Google authentication successful.",
        user,
      });
    } catch (error) {
      console.error("Google callback failed:", error);
      return res.status(500).json({
        message: "Google authentication failed.",
      });
    }
  });


  router.post("/refresh", csrfProtection, async (req, res) => {
    const oldToken = req.cookies?.refresh_token;

    if (!oldToken) {
      return res.status(401).json({ message: "Refresh token missing." });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const oldHash = hashRefreshToken(oldToken);

      const result = await client.query(
        `SELECT s.*, u.role
         FROM refresh_sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = $1
         FOR UPDATE OF s`,
        [oldHash]
      );

      if (result.rowCount === 0) {
        await client.query("ROLLBACK");
        return res.status(401).json({ message: "Invalid refresh token." });
      }

      const session = result.rows[0];

      // Detect reuse of an old token.
      if (session.revoked_at) {
        await client.query(
          `UPDATE refresh_sessions
           SET revoked_at = COALESCE(revoked_at, NOW())
           WHERE family_id = $1`,
          [session.family_id]
        );

        await client.query("COMMIT");
        return res.status(401).json({
          message: "Token reuse detected. Login again.",
        });
      }

      if (new Date(session.expires_at) <= new Date()) {
        await client.query(
          `UPDATE refresh_sessions SET revoked_at = NOW() WHERE id = $1`,
          [session.id]
        );

        await client.query("COMMIT");
        return res.status(401).json({ message: "Token expired." });
      }

      const newToken = createRefreshToken();
      const newHash = hashRefreshToken(newToken);

      await client.query(
        `UPDATE refresh_sessions
         SET revoked_at = NOW(), replaced_by_hash = $2
         WHERE id = $1`,
        [session.id, newHash]
      );

      await client.query(
        `INSERT INTO refresh_sessions
         (user_id, family_id, token_hash, expires_at)
         VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
        [session.user_id, session.family_id, newHash]
      );

      await client.query("COMMIT");

      const accessToken = await createAccessToken({
        id: session.user_id,
        role: session.role,
      });

      const secure = process.env.NODE_ENV === "production";

      res.cookie("access_token", accessToken, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        maxAge: 15 * 60 * 1000,
        path: "/",
      });

      res.cookie("refresh_token", newToken, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/auth",
      });

      return res.json({ message: "Tokens refreshed successfully." });

    } catch (error) {
      await client.query("ROLLBACK");
      console.error(error);
      return res.status(500).json({ message: "Refresh failed." });
    } finally {
      client.release();
    }
  });
  return router;
}
