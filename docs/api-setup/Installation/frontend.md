---
sidebar_position: 3
---

# Frontend Installation

This guide installs and runs the Egglord Next.js frontend in `frontend/`. The frontend provides the dashboard, Better Auth Discord login, API-key screens, administration pages, and proxying to the backend.

Use this guide together with [Backend Installation](./backend.md). Start MySQL, generate/migrate the shared Prisma schema, and start the backend before validating frontend login and API calls.

## Prerequisites

### Required

- **Node.js 24 is recommended** for consistency with the backend package's `>=24.0.0` requirement.
- **pnpm** with lockfile-format 9 support. The frontend has `pnpm-lock.yaml`; no pnpm version is pinned by `packageManager`.
- **A running MySQL or MariaDB database** with the Egglord Prisma schema applied.
- **A running backend**, for API proxy requests and backend audit-log delivery.
- **Discord OAuth credentials** for Discord sign-in.

The frontend package does not declare a `node` engine, but Next.js 16.5.3 is the pinned framework release. Node 24 is the safest supported runtime for this repository because it meets the backend requirement and is also compatible with the frontend stack.

## Obtain the Source Code

```bash
git clone https://github.com/Egglord-Discord-Bot/API-server.git
cd API-server/frontend
```

All commands in this guide must be run from `frontend/` unless another directory is named explicitly.

## Install Dependencies

```bash
pnpm install --frozen-lockfile
```

## Shared Database Setup

The frontend also has a Prisma schema and connects directly to MySQL for Better Auth. It must use the **same** `DATABASE_URL` as the backend.

For a clean database, create and migrate the schema from `backend/`:

```bash
cd ../backend
pnpm exec prisma generate
pnpm exec prisma migrate dev --name init
cd ../frontend
pnpm exec prisma generate
```

For deployments that already contain migrations, run `pnpm exec prisma migrate deploy` from `backend/` and then generate each application's Prisma client.

Do not run separate, conflicting migration histories for backend and frontend. Both directories point to the same database and have matching Prisma model definitions for the authentication tables.

## Environment Configuration

Copy the frontend example:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# Linux/macOS
cp .env.example .env
```

## Environment Variables

| Variable | Required | Purpose and format |
|---|---:|---|
| `BETTER_AUTH_URL` | Yes | Public browser-facing frontend base URL, for example `http://localhost:3000` or `https://app.example.com`. Must be a valid absolute HTTP/HTTPS URL with no callback path. In production it must use HTTPS. |
| `BETTER_AUTH_SECRET` | Yes | Random secret shared with the backend. Generate once with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` and set the same value in both `.env` files. |
| `DATABASE_URL` | Yes | The exact MySQL URL used by the backend, in `mysql://user:password@host:port/database` format. |
| `NEXT_PUBLIC_COMPANY_NAME` | Yes | Stable application name. Used in page titles and in the Better Auth cookie prefix. Set the same value in the backend. |
| `NEXT_PUBLIC_BACKEND_URL` | Yes | Browser-visible backend base URL, for example `http://localhost:4500/`. It must end with `/` because `next.config.js` appends `api/:path*`. |
| `BACKEND_INTERNAL_URL` | Optional | Private or container-reachable backend base URL used for frontend-to-backend audit-log calls. The code falls back to `NEXT_PUBLIC_BACKEND_URL` when unset. |
| `DISCORD_CLIENT_ID` | Yes for Discord login | Discord OAuth application client ID. |
| `DISCORD_CLIENT_SECRET` | Yes for Discord login | Discord OAuth application client secret. |
| `REDDIT_ID` | Optional | Reddit application client ID for the admin Reddit OAuth feature. |
| `REDDIT_SECRET` | Optional | Reddit application client secret for the admin Reddit OAuth feature. |

`NODE_ENV` is framework-managed. Do not set it in a normal `.env` file.

There is no active frontend use of `INTERNAL_AUDIT_LOG_SECRET`; it appears in the TypeScript global declaration but is absent from the example file and implementation. Do not configure it unless it is added to application code.

Example local configuration:

```dotenv
BETTER_AUTH_URL="http://localhost:3000"
BETTER_AUTH_SECRET="<same-random-secret-as-backend>"
NEXT_PUBLIC_COMPANY_NAME="Egglord"
DATABASE_URL="mysql://egglord:change-me@127.0.0.1:3306/egglord"
NEXT_PUBLIC_BACKEND_URL="http://localhost:4500/"
BACKEND_INTERNAL_URL="http://localhost:4500/"

DISCORD_CLIENT_ID="<Discord application client ID>"
DISCORD_CLIENT_SECRET="<Discord application client secret>"

REDDIT_ID=""
REDDIT_SECRET=""
```

Do not commit `.env` or real credentials.

## Generate the Prisma Client

Although the frontend package has no Prisma scripts, Prisma is available as a dev dependency:

```bash
pnpm exec prisma generate
```

The generated client is written to `src/types/generated/`.

## Backend API Connection

The frontend uses `NEXT_PUBLIC_BACKEND_URL` in two places:

- Next.js rewrites `/api/*` requests to `${NEXT_PUBLIC_BACKEND_URL}api/*`, except for Better Auth and the admin Reddit API routes.
- The Socket.IO client connects directly to `NEXT_PUBLIC_BACKEND_URL`.

Local setup:

```dotenv
NEXT_PUBLIC_BACKEND_URL="http://localhost:4500/"
BACKEND_INTERNAL_URL="http://localhost:4500/"
```

The backend must use `FRONTEND_URL="http://localhost:3000"` so CORS and Socket.IO accept the frontend origin.

In production, use public HTTPS origins:

```dotenv
BETTER_AUTH_URL="https://app.example.com"
NEXT_PUBLIC_BACKEND_URL="https://api.example.com/"
BACKEND_INTERNAL_URL="http://api:4500/"
```

`BACKEND_INTERNAL_URL` is optional and is useful only when the frontend server cannot or should not use `NEXT_PUBLIC_BACKEND_URL` for server-side audit-log requests. It must be a base URL acceptable to `new URL('/api/internal', backendUrl)`; include the scheme and origin.

## Discord Authentication

1. Create or select a Discord application in the Discord Developer Portal.
2. Set `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` in `frontend/.env`.
3. Add the frontend callback to the application's OAuth2 redirects:

```text
http://localhost:3000/api/auth/callback/discord
```

For production, use:

```text
https://app.example.com/api/auth/callback/discord
```

The Better Auth handler is mounted at `/api/auth/[...all]`, so the callback must use the public frontend origin configured in `BETTER_AUTH_URL`.

Set `BETTER_AUTH_SECRET` to the same secret in both applications and set `NEXT_PUBLIC_COMPANY_NAME` identically. The cookie prefix is derived from the company name by replacing whitespace with `-`.

The backend cookie reader expects Better Auth session cookie names based on `NEXT_PUBLIC_COMPANY_NAME`. Mismatched names prevent backend-authenticated API requests from resolving the user session.

## Reddit OAuth

Reddit OAuth is an optional admin feature. Set `REDDIT_ID` and `REDDIT_SECRET`, and register this callback URL in the Reddit application:

```text
http://localhost:3000/api/admin/reddit/callback
```

For production:

```text
https://app.example.com/api/admin/reddit/callback
```

The callback path and origin are derived from `BETTER_AUTH_URL`. Only administrators can start or complete the Reddit connection. Production redirects require HTTPS. Reddit OAuth will return `503` if the Reddit credentials are not configured.

## Run the Frontend

### Development

Start the backend first, then run:

```bash
pnpm dev
```

This runs `next dev --webpack`. The frontend is available at `http://localhost:3000` unless Next.js reports a different port.

### Production build

```bash
pnpm build
pnpm start
```

`pnpm build` runs `next build`. `pnpm start` runs `next start` on the default Next.js port, `3000`, unless the platform or Next.js start configuration supplies another port.

Verify with:

```bash
curl http://127.0.0.1:3000/
```

For an alternate port:

```bash
PORT=3001 pnpm start
```

PowerShell:

```powershell
$env:PORT="3001"
pnpm start
```

## Production Deployment

- Build and run with Node.js 24 or newer.
- Set every required environment variable in the deployment platform or process environment.
- Set `BETTER_AUTH_URL` to the exact public origin and use HTTPS.
- Set `NEXT_PUBLIC_BACKEND_URL` to the public backend origin with a trailing `/`.
- Set `BACKEND_INTERNAL_URL` only when a private backend URL is needed for server-side requests.
- Set `DATABASE_URL` to the shared database with credentials inaccessible to the public.
- Configure Discord OAuth redirects and, if used, Reddit OAuth redirects for the public origin.
- Run Next.js behind a reverse proxy that preserves host/protocol headers and forwards WebSocket or HTTP traffic as needed for backend proxy/Socket.IO communication.
- Keep `NEXT_PUBLIC_*` values fixed at build time when deploying a static or prebuilt Next.js artifact. A new public URL requires a rebuild.
- Do not expose `BETTER_AUTH_SECRET`, database credentials, Discord credentials, or Reddit credentials through `NEXT_PUBLIC_*` variables.

The frontend has no Docker configuration or repository-specific process-manager configuration.

## Troubleshooting

Common setup and runtime errors are documented in the [FAQ](../FAQ.md).
