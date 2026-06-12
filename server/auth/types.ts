export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
  provider: "google" | "linkedin" | "email" | "apple";
}

export interface AuthSession {
  authenticated: boolean;
  user?: AuthUser;
}

export interface JWTPayload {
  sub: string;
  email?: string;
  name?: string;
  provider: string;
  iat: number;
  exp: number;
}
