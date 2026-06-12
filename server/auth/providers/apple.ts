import jwt from "jsonwebtoken";
import { authConfig } from "../config";
import type { AuthUser } from "../types";

interface AppleTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  id_token: string;
  refresh_token?: string;
}

interface AppleIdTokenPayload {
  iss: string;
  sub: string; // User's unique Apple ID
  aud: string;
  iat: number;
  exp: number;
  email?: string;
  email_verified?: string;
  is_private_email?: string;
  auth_time: number;
}

// Apple requires a JWT client secret signed with your private key
function generateAppleClientSecret(): string {
  const now = Math.floor(Date.now() / 1000);

  const payload = {
    iss: authConfig.apple.teamId,
    iat: now,
    exp: now + 15777000, // ~6 months (max allowed)
    aud: "https://appleid.apple.com",
    sub: authConfig.apple.clientId, // Services ID
  };

  // Sign with ES256 using Apple private key
  return jwt.sign(payload, authConfig.apple.privateKey, {
    algorithm: "ES256",
    keyid: authConfig.apple.keyId,
  });
}

export function getAppleAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: authConfig.apple.clientId,
    redirect_uri: authConfig.apple.redirectUri,
    response_type: "code id_token",
    response_mode: "form_post", // Apple uses form_post
    scope: "name email",
    state,
  });

  return `https://appleid.apple.com/auth/authorize?${params.toString()}`;
}

export async function exchangeAppleCode(
  code: string,
  userPayload?: { name?: { firstName?: string; lastName?: string }; email?: string }
): Promise<AuthUser> {
  const clientSecret = generateAppleClientSecret();

  // Exchange code for tokens
  const tokenResponse = await fetch("https://appleid.apple.com/auth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: authConfig.apple.clientId,
      client_secret: clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: authConfig.apple.redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    console.error("Apple token error:", error);
    throw new Error("Failed to exchange Apple auth code");
  }

  const tokens = (await tokenResponse.json()) as AppleTokenResponse;

  // Decode the id_token to get user info (no verification needed for POC)
  const decoded = jwt.decode(tokens.id_token) as AppleIdTokenPayload;

  if (!decoded || !decoded.sub) {
    throw new Error("Invalid Apple ID token");
  }

  // Apple only sends name on first authorization
  // After that, you need to store it in your database
  let name: string | undefined;
  if (userPayload?.name) {
    const { firstName, lastName } = userPayload.name;
    name = [firstName, lastName].filter(Boolean).join(" ");
  }

  return {
    id: `apple_${decoded.sub}`,
    email: decoded.email || userPayload?.email,
    name,
    provider: "apple",
  };
}
