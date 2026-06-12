import { authConfig } from "../config";
import type { AuthUser } from "../types";

interface LinkedInTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

interface LinkedInUserInfo {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
}

export function getLinkedInAuthUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: authConfig.linkedin.clientId,
    redirect_uri: authConfig.linkedin.redirectUri,
    state,
    scope: "openid profile email",
  });

  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

export async function exchangeLinkedInCode(code: string): Promise<AuthUser> {
  // Exchange code for tokens
  const tokenResponse = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: authConfig.linkedin.clientId,
      client_secret: authConfig.linkedin.clientSecret,
      redirect_uri: authConfig.linkedin.redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    throw new Error("Failed to exchange LinkedIn auth code");
  }

  const tokens = (await tokenResponse.json()) as LinkedInTokenResponse;

  // Fetch user info using OpenID Connect userinfo endpoint
  const userResponse = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  if (!userResponse.ok) {
    throw new Error("Failed to fetch LinkedIn user info");
  }

  const userInfo = (await userResponse.json()) as LinkedInUserInfo;

  return {
    id: `linkedin_${userInfo.sub}`,
    email: userInfo.email,
    name: userInfo.name || `${userInfo.given_name || ""} ${userInfo.family_name || ""}`.trim(),
    provider: "linkedin",
  };
}
