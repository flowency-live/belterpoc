import jwt from "jsonwebtoken";
import type { Response, Request } from "express";
import { authConfig } from "./config";
import type { AuthUser, JWTPayload } from "./types";

const COOKIE_NAME = "belter_session";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

export function createSession(res: Response, user: AuthUser): void {
  const payload: Omit<JWTPayload, "iat" | "exp"> = {
    sub: user.id,
    email: user.email,
    name: user.name,
    provider: user.provider,
  };

  const token = jwt.sign(payload, authConfig.jwtSecret, {
    expiresIn: "7d",
  });

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
}

export function getSession(req: Request): AuthUser | null {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;

  try {
    const payload = jwt.verify(token, authConfig.jwtSecret) as JWTPayload;
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      provider: payload.provider as AuthUser["provider"],
    };
  } catch {
    return null;
  }
}

export function clearSession(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}
