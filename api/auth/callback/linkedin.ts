import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";
import { pendingStates } from "../login";

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";
const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID || "";
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET || "";
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const COOKIE_NAME = "belter_session";

interface LinkedInTokenResponse {
  access_token: string;
}

interface LinkedInUserInfo {
  sub: string;
  email: string;
  name?: string;
  given_name?: string;
  family_name?: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { code, state, error } = req.query;

  if (error || !code || !state) {
    return res.redirect("/?error=auth_failed");
  }

  const pending = pendingStates.get(state as string);
  if (!pending || pending.provider !== "linkedin") {
    return res.redirect("/?error=invalid_state");
  }

  pendingStates.delete(state as string);

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: code as string,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
        redirect_uri: `${BASE_URL}/api/auth/callback/linkedin`,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange LinkedIn auth code");
    }

    const tokens = (await tokenResponse.json()) as LinkedInTokenResponse;

    // Fetch user info
    const userResponse = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userResponse.ok) {
      throw new Error("Failed to fetch LinkedIn user info");
    }

    const userInfo = (await userResponse.json()) as LinkedInUserInfo;

    const name = userInfo.name || `${userInfo.given_name || ""} ${userInfo.family_name || ""}`.trim();

    // Create session token
    const token = jwt.sign(
      {
        sub: `linkedin_${userInfo.sub}`,
        email: userInfo.email,
        name,
        provider: "linkedin",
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
    console.error("LinkedIn auth error:", err);
    return res.redirect("/?error=auth_failed");
  }
}
