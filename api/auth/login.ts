import type { VercelRequest, VercelResponse } from "@vercel/node";

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID || "";
const APPLE_CLIENT_ID = process.env.APPLE_CLIENT_ID || "";

// Store pending auth states (in production, use a database)
const pendingStates = new Map<string, { redirectURL: string; provider: string }>();

export { pendingStates };

export default function handler(req: VercelRequest, res: VercelResponse) {
  const provider = req.query.provider as string;
  const redirectURL = (req.query.redirectURL as string) || "/";

  if (!provider || !["google", "linkedin", "apple"].includes(provider)) {
    return res.status(400).json({ error: "Invalid provider" });
  }

  // Generate state for CSRF protection
  const state = Math.random().toString(36).substring(2, 15);
  pendingStates.set(state, { redirectURL, provider });

  // Clean up old states after 10 minutes
  setTimeout(() => pendingStates.delete(state), 10 * 60 * 1000);

  let authUrl: string;

  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: `${BASE_URL}/api/auth/callback/google`,
      response_type: "code",
      scope: "openid email profile",
      state,
      access_type: "offline",
      prompt: "select_account",
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (provider === "linkedin") {
    const params = new URLSearchParams({
      response_type: "code",
      client_id: LINKEDIN_CLIENT_ID,
      redirect_uri: `${BASE_URL}/api/auth/callback/linkedin`,
      state,
      scope: "openid profile email",
    });
    authUrl = `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  } else {
    // Apple
    const params = new URLSearchParams({
      client_id: APPLE_CLIENT_ID,
      redirect_uri: `${BASE_URL}/api/auth/callback/apple`,
      response_type: "code id_token",
      response_mode: "form_post",
      scope: "name email",
      state,
    });
    authUrl = `https://appleid.apple.com/auth/authorize?${params.toString()}`;
  }

  return res.redirect(authUrl);
}
