import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, redirectURL } = req.body;

  if (!email || !email.includes("@")) {
    return res.status(400).json({ ok: false, error: "Invalid email" });
  }

  // In a real implementation, send an email with a magic link
  // For POC, create a dev link that auto-authenticates
  const token = Buffer.from(JSON.stringify({ email, redirectURL })).toString("base64url");
  const devLink = `/api/auth/magic?token=${token}`;

  return res.json({ ok: true, devLink });
}
