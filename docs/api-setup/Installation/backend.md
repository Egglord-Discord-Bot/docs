---
sidebar_position: 2
---

# Backend Installation

This guide installs and runs the Egglord API server backend. The backend is a Node.js/Express 5/TypeScript application in `backend/`. It uses MySQL through Prisma, Better Auth-compatible API sessions, Socket.IO, and optional third-party APIs.

Use this guide together with [Frontend Installation](./frontend.md). Both applications must use the same database and the frontend must be configured with the backend's public URL.

## Prerequisites

### Required

- **Node.js 24 or newer.** The backend package declares `node >=24.0.0`.
- **pnpm.** The repository contains `pnpm-lock.yaml` and both backend and frontend `pnpm-workspace.yaml` files. No pnpm version is pinned by `packageManager`, so use a current pnpm release that supports lockfile format 9.
- **MySQL or MariaDB.** Prisma uses the MySQL provider and the runtime uses `@prisma/adapter-mariadb`.
- **Two MaxMind GeoLite2 `.mmdb` database files**:
  - `backend/src/assets/GeoLite2-City.mmdb`
  - `backend/src/assets/GeoLite2-ASN.mmdb`

The backend imports both files when `src/accessors/AuditLog.ts` loads. A clean checkout does **not** contain these files, and the backend will fail to start without them.

### Optional native build tools

The backend depends on native packages, including `@tensorflow/tfjs-node`, `@tensorflow/tfjs-node-gpu`, `@napi-rs/canvas`, and Tesseract.js. On Linux, provide the operating-system dependencies required by your Node 24 build toolchain. On Windows, native package installation may require the Visual C++ build tools if a prebuilt binary is unavailable.

## Obtain the Source Code

```bash
git clone https://github.com/Egglord-Discord-Bot/API-server.git
cd API-server/backend
```

All commands in this guide that do not explicitly say otherwise must be run from `backend/`.

## Install Dependencies

```bash
pnpm install --frozen-lockfile
```

The lockfile is the source of truth. Do not substitute npm or Yarn for installation.

## Create the Required Asset Files

The backend requires GeoLite2 City and ASN databases:

1. Create or sign in to a MaxMind account and obtain GeoLite2 City and GeoLite2 ASN database downloads.
2. Extract the downloaded databases.
3. Copy the files into `backend/src/assets/` using these exact names:

```text
backend/src/assets/GeoLite2-City.mmdb
backend/src/assets/GeoLite2-ASN.mmdb
```

Do not commit the database files or licensing credentials to the repository.

## Database Setup

### 1. Create a MySQL database and user

Create an empty database and a MySQL user that can connect to it and run schema migrations. Record the connection details as a URL in this exact format:

```text
mysql://USERNAME:PASSWORD@HOST:PORT/DATABASE
```

The runtime parser in `src/utils/Utils.ts` requires this format and does not support URL query parameters or a missing explicit port.

Examples:

```text
# Local MySQL
mysql://egglord:change-me@127.0.0.1:3306/egglord

# Remote MySQL
mysql://egglord:change-me@db.example.com:3306/egglord
```

The password must be URL-encoded if it contains reserved URL characters.

### 2. Configure the environment

Copy the example file:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# Linux/macOS
cp .env.example .env
```

Set at least `DATABASE_URL`, `FRONTEND_URL`, `NEXT_PUBLIC_COMPANY_NAME`, and `BETTER_AUTH_SECRET`.

Generate separate random secrets for each application environment. A suitable 32-byte value can be generated with Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Use the generated value for `BETTER_AUTH_SECRET` in both the backend and frontend.

## Environment Variables

| Variable | Required | Purpose and format |
|---|---:|---|
| `DATABASE_URL` | Yes | MySQL URL in `mysql://user:password@host:port/database` format. Used by Prisma and the runtime adapter. |
| `FRONTEND_URL` | Yes | Exact browser-facing frontend origin, for example `http://localhost:3000` or `https://app.example.com`. Used for Express and Socket.IO CORS. Do not include a path or trailing API route. |
| `PORT` | No | HTTP port. The example uses `4500`; if omitted, the implementation defaults to `3000`. |
| `BETTER_AUTH_SECRET` | Yes | Shared secret used to authenticate frontend-created internal audit-log requests and other server integrations. Use the same value in the frontend. |
| `NEXT_PUBLIC_COMPANY_NAME` | Yes | Application name and part of the Better Auth cookie prefix. Use the same value in the frontend. Avoid leading/trailing whitespace and use a stable name. |
| `DEBUG` | No | Set to the exact string `true` to enable database/query debug logging. Any other value is false. |
| `REDDIT_ID` | Optional | Reddit application client ID. Required for enabled Reddit API and dashboard OAuth features. |
| `REDDIT_SECRET` | Optional | Reddit application client secret. Required with `REDDIT_ID`. |
| `DISCORD_TOKEN` | Optional | Discord bot token for Discord API features. |
| `TWITCH_ID` | Optional | Twitch application client ID. Required with `TWITCH_SECRET` for Twitch API features. |
| `TWITCH_SECRET` | Optional | Twitch application client secret. Required with `TWITCH_ID`. |
| `WEATHER_TOKEN` | Optional | API key for the Weather API endpoint. |
| `R6_EMAIL` | Optional | Rainbow Six Siege account email. Required with `R6_PASSWORD`. |
| `R6_PASSWORD` | Optional | Rainbow Six Siege account password. Required with `R6_EMAIL`. |
| `STEAM_TOKEN` | Optional | Steam Web API key. |
| `FORTNITE_TOKEN` | Optional | TRN Fortnite API key. |
| `RIOT_TOKEN` | Optional | Riot Games API token. |
| `GENIUS_TOKEN` | Optional; currently mismatched | The implementation reads this variable for Genius lyrics, but it is absent from `.env.example`. |
| `GENIUS_API_SECRET` | Listed in the example file only | The example lists this name, but the implementation reads `GENIUS_TOKEN`. Do not assume the `.env.example` name is active. No Genius lyrics configuration is currently wired correctly; developer input is required to resolve the mismatch. |

The following variables are read by the frontend but are not backend runtime variables: `BETTER_AUTH_URL`, `NEXT_PUBLIC_BACKEND_URL`, `BACKEND_INTERNAL_URL`, `DISCORD_CLIENT_ID`, and `DISCORD_CLIENT_SECRET`.

Leave optional credentials empty or unset for features that are not being used. Endpoints using a missing credential may return a disabled-endpoint response.

## Generate the Prisma Client

The Prisma schema is split across `prisma/schema.prisma` and `prisma/models/*.prisma`. Generate the client before building or running:

```bash
pnpm exec prisma generate
```

The generated client is written to `src/types/generated/`.

## Apply Database Migrations

No migration directory or migration SQL is present in the current repository checkout, so an existing database cannot be restored from a repository migration. For a new database, create the initial migration explicitly:

```bash
pnpm exec prisma migrate dev --name init
```

For a database that already has migrations supplied by a deployment branch or operator, apply them instead:

```bash
pnpm exec prisma migrate deploy
```

Do not run `migrate dev` in an unattended production deployment.

Inspect and confirm migration status with:

```bash
pnpm exec prisma migrate status
```

Optional database GUI:

```bash
pnpm db
```

`pnpm db` runs Prisma Studio.

## External Services

Third-party credentials are optional for basic server startup, but the relevant endpoints will be disabled or fail if their credentials are absent:

- **Discord:** bot API access uses `DISCORD_TOKEN`.
- **Reddit:** API access and dashboard OAuth require `REDDIT_ID` and `REDDIT_SECRET`.
- **Twitch:** API access requires `TWITCH_ID` and `TWITCH_SECRET`.
- **Weather:** the weather endpoint requires `WEATHER_TOKEN`.
- **Rainbow Six Siege:** API access requires `R6_EMAIL` and `R6_PASSWORD`.
- **Steam:** API access requires `STEAM_TOKEN`.
- **Fortnite:** API access requires `FORTNITE_TOKEN`.
- **Riot Games:** API access requires `RIOT_TOKEN`.
- **Genius:** the code currently references `GENIUS_TOKEN`, while the environment example declares `GENIUS_API_SECRET`; this mismatch must be resolved in the source before documenting a working credential.

The backend also makes outbound HTTPS requests for many public and third-party integrations. The server needs outbound network access and DNS.

## Run the Backend

### Production start

```bash
pnpm start
```

The `prestart` script runs `pnpm run build` automatically, then `start` runs `node .`. Because `main` is `dist/index.js`, the server starts from the compiled output.

Confirm startup by checking logs for:

```text
Started on PORT: <port>
```

Then send a request to a route known by the generated API route set. A root or unknown endpoint should not be used as a health check because `/` is not an API route. The missing-endpoint response can be used for a basic reachability check:

```bash
curl http://127.0.0.1:4500/not-a-real-route
```

If `FRONTEND_URL` is `http://localhost:3000` and `PORT=4500`, the backend base URL is `http://localhost:4500/`.

## Production Deployment

- Build and run with Node.js 24 or newer.
- Run migrations with `pnpm exec prisma migrate deploy` before or during deployment, but never simultaneously across uncoordinated instances.
- Set all environment variables in the process manager or platform configuration. Do not copy `.env` files to public images.
- Ensure `FRONTEND_URL` is the exact public frontend origin; it controls CORS and Socket.IO origin validation.
- Provide both GeoLite2 `.mmdb` files at the paths used by the application. Include them in the deployed package or mount them before startup.
- Preserve `src/utils/logs/` as writable storage for rolling log files.
- Run behind a reverse proxy that forwards HTTP, WebSocket, and Socket.IO traffic. The process already enables Express `trust proxy`.
- Forward the original host and, where supported, `X-Forwarded-For` or the proxy headers recognized in `Utils.getIP`.
- The backend does not provide TLS itself; terminate HTTPS at the reverse proxy or load balancer. Socket.IO uses the same server and port.
- Uploaded files are temporary: Formidable writes multipart image uploads to temporary storage, and the server deletes them after processing. No durable file-volume setup is implemented.
- Database backups and database credential rotation are operator responsibilities.
- Set a restart policy with a process manager such as systemd, PM2, or a container platform.

## Troubleshooting

Common setup and runtime errors are documented in the [FAQ](../FAQ.md).
