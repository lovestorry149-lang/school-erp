import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env";
import type { Role } from "@prisma/client";

// Access token payload shape used by every authenticated request.
// schoolId is null only for SUPER_ADMIN.
export interface AccessTokenPayload {
  sub: string; // user id (or student id for STUDENT role)
  role: Role;
  schoolId: string | null;
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.jwtAccessTtl });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload;
}

// Refresh tokens are random opaque strings — we store only a SHA-256 hash of
// them in the DB so a leaked database dump can't be replayed as a session.
export function generateRefreshToken(): string {
  return crypto.randomBytes(48).toString("hex");
}

export function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
