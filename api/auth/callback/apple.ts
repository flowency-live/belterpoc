import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";
import { pendingStates } from "../login";

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";
const APPLE_CLIENT_ID = process.env.APPLE_CLIENT_ID || "";
const APPLE_TEAM_ID = process.env.APPLE_TEAM_ID || "";
const APPLE_KEY_ID = process.env.APPLE_KEY_ID || "";
const APPLE_PRIVATE_KEY = (process.env.APPLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const COOKIE_NAME = "belter_session";

interface AppleTokenResponse {
  access_token: string;
  id_token: string;
}

interface AppleIdTokenPayload {
  sub: string;
  email?: string;
}

function generateAppleClientSecret(): string {
  const now = Math.floor(Date.now() / 1000);

  const payload = {
    iss: APPLE_TEAM_ID,
    iat: now,
    exp: now + 15777000,
    aud: "https://appleid.apple.com",
    sub: APPLE_CLIENT_ID,
  };

  return jwt.sign(payload, APPLE_PRIVATE_KEY, {
    algorithm: "ES256",
    keyid: APPLE_KEY_ID,
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Apple uses POST with form_post response mode
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { code, state, error, user: userJson } = req.body;

  if (error || !code || !state) {
    return res.redirect("/?error=auth_failed");
  }

  const pending = pendingStates.get(state as string);
  if (!pending || pending.provider !== "apple") {
    return res.redirect("/?error=invalid_state");
  }

  pendingStates.delete(state as string);

  try {
    // Parse user data (Apple sends this as JSON string on first auth only)
    let userPayload: { name?: { firstName?: string; lastName?: string }; email?: string } | undefined;
    if (userJson) {
      try {
        userPayload = typeof userJson === "string" ? JSON.parse(userJson) : userJson;
      } catch {
        // Ignore parse errors
      }
    }

    const clientSecret = generateAppleClientSecret();

    // Exchange code for tokens
    const tokenResponse = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: APPLE_CLIENT_ID,
        client_secret: clientSecret,
        code: code as string,
        grant_type: "authorization_code",
        redirect_uri: `${BASE_URL}/api/auth/callback/apple`,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange Apple auth code");
    }

    const tokens = (await tokenResponse.json()) as AppleTokenResponse;

    // Decode the id_token to get user info
    const decoded = jwt.decode(tokens.id_token) as AppleIdTokenPayload;

    if (!decoded || !decoded.sub) {
      throw new Error("Invalid Apple ID token");
    }

    // Build name from user payload (only available on first auth)
    let name: string | undefined;
    if (userPayload?.name) {
      const { firstName, lastName } = userPayload.name;
      name = [firstName, lastName].filter(Boolean).join(" ");
    }

    // Create session token
    const token = jwt.sign(
      {
        sub: `apple_${decoded.sub}`,
        email: decoded.email || userPayload?.email,
        name,
        provider: "apple",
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
    console.error("Apple auth error:", err);
    return res.redirect("/?error=auth_failed");
  }
}
