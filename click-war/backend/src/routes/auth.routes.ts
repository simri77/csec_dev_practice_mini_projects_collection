import { Router } from "express";
import type { RedisClientType } from "redis";
import { googleClient, googleConfig } from "../config/google.js";
import {
  generateRandomValue,
  generateCodeChallenge,
} from "../services/oauth.service.js";

export function createAuthRouter(redis: RedisClientType) {
  const router = Router();

  router.get("/google", async (_req, res) => {
    try {
      const state = generateRandomValue();
      const nonce = generateRandomValue();
      const codeVerifier = generateRandomValue();

      const codeChallenge = generateCodeChallenge(codeVerifier);

      const transaction = JSON.stringify({
        nonce,
        codeVerifier,
      });

      // Store the temporary OAuth transaction for 5 minutes.
      const stored = await redis.set(
        `oauth:state:${state}`,
        transaction,
        {
          EX: 300,
          NX: true,
        }
      );

      if (stored !== "OK") {
        return res.status(503).json({
          message: "Could not initialize login. Try again.",
        });
      }

      // Bind the OAuth transaction to this browser.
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
        code_challenge_method: "S256",
      });

      return res.redirect(302, authorizationUrl);

    } catch (error) {
      console.error("Google login initialization failed:", error);

      return res.status(500).json({
        message: "Unable to start Google login.",
      });
    }
  });

  return router;
}