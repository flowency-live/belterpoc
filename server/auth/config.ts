// OAuth configuration from environment variables
export const authConfig = {
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  baseUrl: process.env.BASE_URL || "http://localhost:5000",

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    get redirectUri() {
      return `${authConfig.baseUrl}/api/auth/callback/google`;
    },
  },

  linkedin: {
    clientId: process.env.LINKEDIN_CLIENT_ID || "",
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET || "",
    get redirectUri() {
      return `${authConfig.baseUrl}/api/auth/callback/linkedin`;
    },
  },

  apple: {
    clientId: process.env.APPLE_CLIENT_ID || "", // Services ID (e.g., com.belter.auth)
    teamId: process.env.APPLE_TEAM_ID || "",
    keyId: process.env.APPLE_KEY_ID || "",
    // Private key should be the PEM content with \n for newlines
    privateKey: (process.env.APPLE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    get redirectUri() {
      return `${authConfig.baseUrl}/api/auth/callback/apple`;
    },
  },
};
