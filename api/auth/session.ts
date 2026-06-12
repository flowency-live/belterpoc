import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";

const COOKIE_NAME = "belter_session";
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

interface JWTPayload {
  sub: string;
  email: string;
  name?: string;
  provider: string;
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    return res.json({ authenticated: false });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return res.json({
      authenticated: true,
      user: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        provider: payload.provider,
      },
    });
  } catch {
    return res.json({ authenticated: false });
  }
}
