import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const COOKIE_NAME = "belter_session";

export default function handler(req: VercelRequest, res: VercelResponse) {
  const { token } = req.query;

  if (!token) {
    return res.redirect("/?error=invalid_token");
  }

  try {
    const decoded = JSON.parse(Buffer.from(token as string, "base64url").toString());

    // Create session token
    const sessionToken = jwt.sign(
      {
        sub: `email_${decoded.email}`,
        email: decoded.email,
        provider: "email",
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Set cookie
    res.setHeader(
      "Set-Cookie",
      `${COOKIE_NAME}=${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
    );

    return res.redirect(decoded.redirectURL || "/");
  } catch {
    return res.redirect("/?error=invalid_token");
  }
}
