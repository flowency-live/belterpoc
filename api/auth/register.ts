import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const COOKIE_NAME = "belter_session";

interface RegisterBody {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  organization: string;
  function: string;
  country: string;
  marketingConsent: boolean;
  redirectURL?: string;
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = req.body as RegisterBody;

  // Validate required fields
  if (!body.email || !body.email.includes("@")) {
    return res.status(400).json({ ok: false, error: "Invalid email" });
  }
  if (!body.password || body.password.length < 8) {
    return res.status(400).json({ ok: false, error: "Password too short" });
  }
  if (!body.firstName || !body.lastName) {
    return res.status(400).json({ ok: false, error: "Name required" });
  }

  // In a real implementation, you would:
  // 1. Check if user already exists
  // 2. Hash the password
  // 3. Store in database
  // 4. Send verification email

  // For POC, create session directly
  const sessionToken = jwt.sign(
    {
      sub: `email_${body.email}`,
      email: body.email,
      name: `${body.firstName} ${body.lastName}`,
      provider: "email",
      organization: body.organization,
      jobTitle: body.jobTitle,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  // Set cookie
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
  );

  // Return dev link for immediate redirect
  const redirectURL = body.redirectURL || "/";

  return res.json({
    ok: true,
    devLink: redirectURL,
    user: {
      email: body.email,
      name: `${body.firstName} ${body.lastName}`,
    }
  });
}
