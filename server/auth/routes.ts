import { Router, type Request, type Response } from "express";
import { createSession, getSession, clearSession } from "./session";
import { getGoogleAuthUrl, exchangeGoogleCode } from "./providers/google";
import { getLinkedInAuthUrl, exchangeLinkedInCode } from "./providers/linkedin";
import { getAppleAuthUrl, exchangeAppleCode } from "./providers/apple";
import type { AuthUser } from "./types";

const router = Router();

// Store pending auth states (in production, use Redis or similar)
const pendingStates = new Map<string, { redirectURL: string; provider: string }>();

// GET /api/auth/session - Check current session
router.get("/session", (req: Request, res: Response) => {
  const user = getSession(req);
  if (user) {
    res.json({ authenticated: true, user });
  } else {
    res.json({ authenticated: false });
  }
});

// GET /api/auth/login - Start OAuth flow
router.get("/login", (req: Request, res: Response) => {
  const provider = req.query.provider as string;
  const redirectURL = (req.query.redirectURL as string) || "/";

  if (!provider || !["google", "linkedin", "apple"].includes(provider)) {
    res.status(400).json({ error: "Invalid provider" });
    return;
  }

  // Generate state for CSRF protection
  const state = Math.random().toString(36).substring(2, 15);
  pendingStates.set(state, { redirectURL, provider });

  // Clean up old states after 10 minutes
  setTimeout(() => pendingStates.delete(state), 10 * 60 * 1000);

  let authUrl: string;
  if (provider === "google") {
    authUrl = getGoogleAuthUrl(state);
  } else if (provider === "linkedin") {
    authUrl = getLinkedInAuthUrl(state);
  } else {
    authUrl = getAppleAuthUrl(state);
  }

  res.redirect(authUrl);
});

// GET /api/auth/callback/google - Google OAuth callback
router.get("/callback/google", async (req: Request, res: Response) => {
  const { code, state, error } = req.query;

  if (error || !code || !state) {
    res.redirect("/?error=auth_failed");
    return;
  }

  const pending = pendingStates.get(state as string);
  if (!pending || pending.provider !== "google") {
    res.redirect("/?error=invalid_state");
    return;
  }

  pendingStates.delete(state as string);

  try {
    const user = await exchangeGoogleCode(code as string);
    createSession(res, user);
    res.redirect(pending.redirectURL);
  } catch (err) {
    console.error("Google auth error:", err);
    res.redirect("/?error=auth_failed");
  }
});

// GET /api/auth/callback/linkedin - LinkedIn OAuth callback
router.get("/callback/linkedin", async (req: Request, res: Response) => {
  const { code, state, error } = req.query;

  if (error || !code || !state) {
    res.redirect("/?error=auth_failed");
    return;
  }

  const pending = pendingStates.get(state as string);
  if (!pending || pending.provider !== "linkedin") {
    res.redirect("/?error=invalid_state");
    return;
  }

  pendingStates.delete(state as string);

  try {
    const user = await exchangeLinkedInCode(code as string);
    createSession(res, user);
    res.redirect(pending.redirectURL);
  } catch (err) {
    console.error("LinkedIn auth error:", err);
    res.redirect("/?error=auth_failed");
  }
});

// POST /api/auth/callback/apple - Apple OAuth callback (uses form_post)
router.post("/callback/apple", async (req: Request, res: Response) => {
  const { code, state, error, user: userJson } = req.body;

  if (error || !code || !state) {
    res.redirect("/?error=auth_failed");
    return;
  }

  const pending = pendingStates.get(state as string);
  if (!pending || pending.provider !== "apple") {
    res.redirect("/?error=invalid_state");
    return;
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

    const user = await exchangeAppleCode(code as string, userPayload);
    createSession(res, user);
    res.redirect(pending.redirectURL);
  } catch (err) {
    console.error("Apple auth error:", err);
    res.redirect("/?error=auth_failed");
  }
});

// POST /api/auth/email - Request magic link (simplified for POC)
router.post("/email", (req: Request, res: Response) => {
  const { email, redirectURL } = req.body;

  if (!email || !email.includes("@")) {
    res.status(400).json({ ok: false, error: "Invalid email" });
    return;
  }

  // In a real implementation, send an email with a magic link
  // For POC, create a dev link that auto-authenticates
  const token = Buffer.from(JSON.stringify({ email, redirectURL })).toString("base64url");
  const devLink = `/api/auth/magic?token=${token}`;

  res.json({ ok: true, devLink });
});

// GET /api/auth/magic - Handle magic link (dev only)
router.get("/magic", (req: Request, res: Response) => {
  const { token } = req.query;

  if (!token) {
    res.redirect("/?error=invalid_token");
    return;
  }

  try {
    const decoded = JSON.parse(Buffer.from(token as string, "base64url").toString());
    const user: AuthUser = {
      id: `email_${decoded.email}`,
      email: decoded.email,
      provider: "email",
    };
    createSession(res, user);
    res.redirect(decoded.redirectURL || "/");
  } catch {
    res.redirect("/?error=invalid_token");
  }
});

// POST /api/auth/register - Full registration
router.post("/register", (req: Request, res: Response) => {
  const { email, password, firstName, lastName, jobTitle, organization, redirectURL } = req.body;

  // Validate required fields
  if (!email || !email.includes("@")) {
    res.status(400).json({ ok: false, error: "Invalid email" });
    return;
  }
  if (!password || password.length < 8) {
    res.status(400).json({ ok: false, error: "Password too short" });
    return;
  }
  if (!firstName || !lastName) {
    res.status(400).json({ ok: false, error: "Name required" });
    return;
  }

  // In a real implementation, you would hash password and store in database
  // For POC, create session directly
  const user: AuthUser = {
    id: `email_${email}`,
    email,
    name: `${firstName} ${lastName}`,
    provider: "email",
  };

  createSession(res, user);

  res.json({
    ok: true,
    devLink: redirectURL || "/",
    user: {
      email,
      name: `${firstName} ${lastName}`,
    }
  });
});

// POST /api/auth/logout - Clear session
router.post("/logout", (_req: Request, res: Response) => {
  clearSession(res);
  res.json({ ok: true });
});

export default router;
