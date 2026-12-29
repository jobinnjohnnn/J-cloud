# J-CLOUD — Your Database. Your Cloud.

Private, password-only PostgreSQL control centre. Next.js App Router + TypeScript + Neon + Vercel.

## What is implemented

- Password-only owner login, Argon2id verification, signed HTTP-only session cookie.
- Database-backed login throttling (8 failed attempts per 15 minutes).
- Neon project provisioning through the Neon API and actual connection URI retrieval.
- AES-256-GCM encryption of stored connection URIs.
- Database list/details, reveal connection URL, confirmed provider deletion.
- SQL editor with Monaco, server-side credential retrieval, statement timeout and bounded result display.
- Project groups and database associations.
- Honest unavailable states for storage metrics and backups rather than fabricated values.
- Password rotation stored as an Argon2id hash in the private control database.

## Architecture

Vercel hosts the Next.js application and serverless route handlers. Neon hosts the control-plane PostgreSQL database and the separately provisioned project databases. Vercel does not host PostgreSQL.

The first Neon database is the **control database**. It stores J-CLOUD metadata, encrypted connection URIs, project groups, login attempts and the changed password hash. Each created Neon project gets its own PostgreSQL resource.

## Requirements

- Node.js 20.9+
- A Neon account and API key
- A Neon PostgreSQL database for J-CLOUD's control plane
- A Vercel account

## Local setup

1. Extract the project and open its directory.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env.local` from `.env.example`.
4. Create a Neon PostgreSQL database to use as the control plane. Copy its pooled or direct connection string into `DATABASE_URL`.
5. Create a Neon API key in Neon Console → Account settings → API keys. Set `NEON_API_KEY`.
6. Generate an Argon2id hash for your initial password:

   ```bash
   node -e "require('argon2').hash('Replace-With-A-Long-Unique-Password').then(console.log)"
   ```

   Put the printed hash in `J_CLOUD_PASSWORD_HASH`. Use a unique password of at least 12 characters.
7. Generate secrets:

   ```bash
   openssl rand -base64 48
   openssl rand -hex 32
   ```

   Put the first output in `SESSION_SECRET` and the second in `ENCRYPTION_KEY`.
8. Set `NEON_DEFAULT_REGION` to a region supported by your Neon account if desired.
9. Start locally:

   ```bash
   npm run dev
   ```

10. Open http://localhost:3000 and sign in.

The control-plane tables are created automatically on first authenticated use. Keep `DATABASE_URL`, `NEON_API_KEY`, `SESSION_SECRET`, `ENCRYPTION_KEY` and `J_CLOUD_PASSWORD_HASH` server-only. Never prefix them with `NEXT_PUBLIC_`.

## Build

```bash
npm run build
```

## Deploy to Vercel

1. Push this project to a **new private GitHub repository**. Do not overwrite your existing `john-cloud-db` project.
2. In Vercel, choose Add New → Project and import the repository.
3. Add every variable from `.env.example` under Project Settings → Environment Variables. Use production values, not local placeholders.
4. Deploy.
5. Open the deployment URL and sign in.
6. Create a test database and verify it appears in Neon Console before using it for a real application.

## First real database

1. Sign in to J-CLOUD.
2. Open Databases → New database.
3. Enter a name and choose a Neon region.
4. Select Create real database.
5. J-CLOUD calls Neon from the server, stores the returned URI encrypted, and shows the real URI in the one-time creation result.
6. Copy it into the target application's server-side environment variable (for example `DATABASE_URL`). Never commit it to Git or expose it in browser JavaScript.

## Neon API behaviour

J-CLOUD uses Neon API v2 for region discovery, project creation, connection URI retrieval and project deletion. Resource creation may incur charges or consume plan limits. If a resource is created but metadata persistence fails, inspect Neon Console and reconcile the resource manually; the app deliberately does not claim success when metadata storage fails.

## Important production hardening

This is a functional first implementation, not a substitute for a security review before storing critical production data.

- The SQL editor intentionally permits powerful SQL because this is a private owner console. Treat it as root-level access to the selected database. Do not expose the application publicly without additional controls.
- Configure Vercel deployment protection or an IP allowlist where possible. Use a strong unique password and keep the API key scoped and rotated.
- Rate limiting currently uses the control database and is shared across serverless instances. Add edge/WAF throttling for stronger distributed abuse protection.
- Sessions are signed stateless cookies; changing the master password does not instantly revoke an already-issued cookie. The cookie expires at its configured TTL. For immediate global revocation, implement a server-side session version check.
- Neon backup/PITR and storage/compute metrics vary by plan and API availability. This starter links to Neon Console instead of fabricating backup entries or usage values.
- Database creation currently uses the Neon project's default `neondb` database and `neondb_owner` role returned by the Neon API. Verify these values and your Neon account's default role behaviour in Console.
- Store backups separately from the control database. Do not rely on Vercel's filesystem for persistent data.

## Environment variables

See `.env.example`. All variables are server-only.
