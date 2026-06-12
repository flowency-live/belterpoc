# OAuth Configuration Guide

This document outlines all configuration needed to get OAuth authentication working with Google, LinkedIn, and Apple.

## Environment Variables

All OAuth credentials are configured via environment variables. For local development, create a `.env` file in the project root. For Vercel, add these in the project settings under Environment Variables.

```env
# Required: Your deployed URL (no trailing slash)
BASE_URL=https://your-domain.vercel.app

# Required: Secret for signing JWT session tokens
JWT_SECRET=your-secure-random-string-at-least-32-chars

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# LinkedIn OAuth
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret

# Apple OAuth
APPLE_CLIENT_ID=com.your-domain.auth
APPLE_TEAM_ID=XXXXXXXXXX
APPLE_KEY_ID=XXXXXXXXXX
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_CONTENT_HERE\n-----END PRIVATE KEY-----"
```

---

## Google OAuth Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Navigate to **APIs & Services** > **OAuth consent screen**

### 2. Configure OAuth Consent Screen

1. Select **External** user type
2. Fill in:
   - App name: `Belter`
   - User support email: your email
   - Developer contact email: your email
3. Add scopes: `openid`, `email`, `profile`
4. Add test users if in testing mode

### 3. Create OAuth Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Application type: **Web application**
4. Name: `Belter Web`
5. Authorized redirect URIs:
   ```
   http://localhost:5000/api/auth/callback/google
   https://your-domain.vercel.app/api/auth/callback/google
   ```
6. Copy the **Client ID** and **Client Secret**

### Environment Variables

```env
GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxx
```

---

## LinkedIn OAuth Setup

### 1. Create LinkedIn App

1. Go to [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps)
2. Click **Create app**
3. Fill in:
   - App name: `Belter`
   - LinkedIn Page: Select or create your company page
   - App logo: Upload logo
4. Accept terms and create

### 2. Configure Products

1. In your app, go to **Products** tab
2. Request access to **Sign In with LinkedIn using OpenID Connect**
3. Wait for approval (usually instant)

### 3. Configure OAuth Settings

1. Go to **Auth** tab
2. Add Authorized redirect URLs:
   ```
   http://localhost:5000/api/auth/callback/linkedin
   https://your-domain.vercel.app/api/auth/callback/linkedin
   ```
3. Copy **Client ID** and **Primary Client Secret**

### Environment Variables

```env
LINKEDIN_CLIENT_ID=xxxxxxxxxxxxxx
LINKEDIN_CLIENT_SECRET=xxxxxxxxxxxxxxxx
```

---

## Apple OAuth Setup

Apple Sign In is more complex and requires an Apple Developer account ($99/year).

### 1. Create App ID

1. Go to [Apple Developer Portal](https://developer.apple.com/account)
2. Navigate to **Certificates, Identifiers & Profiles**
3. Go to **Identifiers** > Click **+**
4. Select **App IDs** > **App**
5. Fill in:
   - Description: `Belter`
   - Bundle ID: `com.belter.app` (Explicit)
6. Enable **Sign in with Apple**
7. Register

### 2. Create Services ID

1. Go to **Identifiers** > Click **+**
2. Select **Services IDs**
3. Fill in:
   - Description: `Belter Auth`
   - Identifier: `com.belter.auth` (this becomes APPLE_CLIENT_ID)
4. Register
5. Click on the newly created Services ID
6. Enable **Sign in with Apple**
7. Click **Configure**:
   - Primary App ID: Select your App ID from step 1
   - Domains: `your-domain.vercel.app`
   - Return URLs:
     ```
     http://localhost:5000/api/auth/callback/apple
     https://your-domain.vercel.app/api/auth/callback/apple
     ```
8. Save

### 3. Create Private Key

1. Go to **Keys** > Click **+**
2. Key Name: `Belter Sign In`
3. Enable **Sign in with Apple**
4. Click **Configure** > Select your Primary App ID
5. Register
6. **Download the key file** (you can only download once!)
7. Note the **Key ID** displayed

### 4. Get Team ID

Your Team ID is visible in the top right of the Developer Portal, or in **Membership** details.

### Environment Variables

```env
# Services ID from step 2
APPLE_CLIENT_ID=com.belter.auth

# From Membership details
APPLE_TEAM_ID=XXXXXXXXXX

# From step 3 when creating the key
APPLE_KEY_ID=XXXXXXXXXX

# Contents of the .p8 file you downloaded
# Replace newlines with \n for env var format
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQg...\n-----END PRIVATE KEY-----"
```

### Converting the Private Key

The downloaded `.p8` file contains the private key. To convert it for environment variables:

```bash
# View the key content
cat AuthKey_XXXXXXXXXX.p8

# Or convert to single line with \n
awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' AuthKey_XXXXXXXXXX.p8
```

---

## Vercel Deployment

### 1. Deploy Project

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel

# Follow prompts to link to your Vercel account
```

### 2. Set Environment Variables

In Vercel Dashboard:

1. Go to your project > **Settings** > **Environment Variables**
2. Add all variables from the `.env` example above
3. Set for **Production**, **Preview**, and **Development** as needed

**Important for APPLE_PRIVATE_KEY:**
- Vercel handles multiline strings, so you can paste the key directly
- Or use the `\n` escaped version

### 3. Update Redirect URLs

After deployment, update OAuth redirect URLs in all providers:
- Google Cloud Console
- LinkedIn Developer Portal
- Apple Developer Portal

Use your Vercel domain: `https://your-project.vercel.app/api/auth/callback/{provider}`

---

## Local Development

### 1. Create .env file

Copy the environment variables to `.env` in project root:

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 2. Update BASE_URL

For local development:

```env
BASE_URL=http://localhost:5000
```

### 3. Run the dev server

```bash
# From project root
npm run dev
```

---

## Callback URLs Summary

| Provider | Local Development | Production |
|----------|-------------------|------------|
| Google | `http://localhost:5000/api/auth/callback/google` | `https://your-domain.vercel.app/api/auth/callback/google` |
| LinkedIn | `http://localhost:5000/api/auth/callback/linkedin` | `https://your-domain.vercel.app/api/auth/callback/linkedin` |
| Apple | `http://localhost:5000/api/auth/callback/apple` | `https://your-domain.vercel.app/api/auth/callback/apple` |

---

## Troubleshooting

### "redirect_uri_mismatch" Error

The redirect URL in your OAuth request doesn't match what's registered. Check:
- BASE_URL environment variable matches your domain exactly
- No trailing slash in BASE_URL
- Redirect URLs are registered in provider dashboard

### "invalid_client" Error

Client ID or Secret is wrong. Verify:
- No extra whitespace in environment variables
- Correct project/app selected in provider dashboard

### Apple "invalid_grant" Error

Usually means:
- Private key is malformed (check `\n` escaping)
- Key ID doesn't match the key
- Services ID not properly configured

### Session Not Persisting

Check:
- JWT_SECRET is set and consistent
- Cookie domain allows your site
- HTTPS is used in production (cookies are Secure)

---

## Security Notes

1. **Never commit `.env` files** - They're in `.gitignore`
2. **Rotate secrets regularly** - Especially JWT_SECRET
3. **Use strong JWT_SECRET** - At least 32 random characters
4. **Keep Apple private key secure** - It cannot be regenerated
5. **Review OAuth scopes** - Only request what you need

---

## Quick Checklist

- [ ] Created Google OAuth app and got Client ID/Secret
- [ ] Created LinkedIn app and got Client ID/Secret
- [ ] Created Apple App ID, Services ID, and Key
- [ ] Set all environment variables in Vercel
- [ ] Added all redirect URLs to each provider
- [ ] Tested login flow for each provider
- [ ] Verified session persists after login
