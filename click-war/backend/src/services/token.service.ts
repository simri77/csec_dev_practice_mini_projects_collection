
import { SignJWT, jwtVerify } from "jose";
import { createHash, randomBytes, randomUUID } from "node:crypto";

const secret = process.env.ACCESS_TOKEN_SECRET;

if (!secret || new TextEncoder().encode(secret).length < 32) {
  throw new Error("ACCESS_TOKEN_SECRET must be at least 32 bytes");
}

const key = new TextEncoder().encode(secret);

export async function createAccessToken(user: {
  id: string;
  role: string;
}) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(key);
}

export function createRefreshToken() {
  return randomBytes(32).toString("base64url");
}

export function hashRefreshToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createTokenFamilyId() {
  return randomUUID();
}


export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, key, {
    algorithms: ["HS256"],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.role !== "string" ||
    !["user", "admin"].includes(payload.role)
  ) {
    throw new Error("Invalid access token");
  }

  return {
    id: payload.sub,
    role: payload.role,
  };
}
