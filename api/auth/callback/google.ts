import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";
import { pendingStates } from "../login";

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const COOKIE_NAME = "belter_session";

interface GoogleTokenResponse {
  access_token: string;
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  name?: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { code, state, error } = req.query;

  if (error || !code || !state) {
    return res.redirect("/?error=auth_failed");
  }

  const pending = pendingStates.get(state as string);
  if (!pending || pending.provider !== "google") {
    return res.redirect("/?error=invalid_state");
  }

  pendingStates.delete(state as string);

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: code as string,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: `${BASE_URL}/api/auth/callback/google`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange Google auth code");
    }

    const tokens = (await tokenResponse.json()) as GoogleTokenResponse;

    // Fetch user info
    const userResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userResponse.ok) {
      throw new Error("Failed to fetch Google user info");
    }

    const userInfo = (await userResponse.json()) as GoogleUserInfo;

    // Create session token
    const token = jwt.sign(
      {
        sub: `google_${userInfo.sub}`,
        email: userInfo.email,
        name: userInfo.name,
        provider: "google",
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Set cookie
    res.setHeader(
      "Set-Cookie",
      `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
    );

    return res.redirect(pending.redirectURL);
  } catch (err) {
    console.error("Google auth error:", err);
    return res.redirect("/?error=auth_failed");
  }
}
