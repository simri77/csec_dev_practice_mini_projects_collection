
import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "node:crypto";

const frontendOrigin =
  process.env.FRONTEND_URL || "http://localhost:5173";

export function csrfProtection(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Safe methods do not change server state.
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");
  const cookieToken = req.cookies?.csrf_token;
  const headerToken = req.get("X-CSRF-Token");

  if (origin !== frontendOrigin) {
    return res.status(403).json({
      message: "Invalid request origin.",
    });
  }

  if (
    typeof cookieToken !== "string" ||
    typeof headerToken !== "string"
  ) {
    return res.status(403).json({
      message: "CSRF token missing.",
    });
  }

  const cookieBuffer = Buffer.from(cookieToken);
  const headerBuffer = Buffer.from(headerToken);

  if (
    cookieBuffer.length !== headerBuffer.length ||
    !timingSafeEqual(cookieBuffer, headerBuffer)
  ) {
    return res.status(403).json({
      message: "Invalid CSRF token.",
    });
  }

  next();
}
