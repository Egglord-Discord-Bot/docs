---
sidebar_position: 4
---

# FAQ

This page contains common installation and troubleshooting questions for the Egglord API server. Setup details are in the [backend guide](./Installation/backend.md) and [frontend guide](./Installation/frontend.md).

## Database migrations

Run migrations from `backend/`:

```bash
pnpm exec prisma migrate dev --name init
pnpm exec prisma migrate status
```

Use `prisma migrate dev` only in development. In production, apply an existing migration set with:

```bash
pnpm exec prisma migrate deploy
```

Generate the corresponding Prisma client after changing or generating the schema:

```bash
# From backend/
pnpm exec prisma generate

# From frontend/
pnpm exec prisma generate
```

Both applications must use the same `DATABASE_URL` and database.

## Native module cannot be found

One known TensorFlow.js native-module error is:

```text
The specified module could not be found.
```

![image](/img/API-missing-module.png)

Confirm that the backend is using Node.js 24 or newer. On Windows, if a prebuilt TensorFlow native module is unavailable, rebuild the native dependencies:

```powershell
pnpm rebuild
```

For a missing Visual Studio build toolchain, install or repair the Visual C++ Build Tools. If the repository's older `napi-v9` and `napi-v8` workaround is required, inspect `backend/node_modules/@tensorflow/tfjs-node/lib/` and use only an explicitly compatible native module for the installed Node.js version.

## Backend environment variables

### `DATABASE_URL is not defined`

Create `backend/.env` and set `DATABASE_URL`. Run backend commands from `backend/`, where the application loads `.env`.

### `Invalid MySQL connection string format`

Use an explicit MySQL port and URL:

```text
mysql://USERNAME:PASSWORD@HOST:3306/DATABASE
```

URL-encode reserved characters in the password.

### Prisma cannot connect or migration fails

- Confirm MySQL is running and reachable from the backend host.
- Confirm the database, username, and password.
- Confirm the database user has migration privileges.
- Run `pnpm exec prisma migrate status` from `backend/`.
- Use `pnpm exec prisma migrate deploy` for an existing migration set. Use `migrate dev` only in development.

### GeoLite2 database files are missing

The backend requires:

```text
backend/src/assets/GeoLite2-City.mmdb
backend/src/assets/GeoLite2-ASN.mmdb
```

Obtain the databases from MaxMind and copy them to the exact paths above. They are not included in the source repository.

### CORS or Socket.IO origin errors

Set `FRONTEND_URL` to the exact public frontend origin:

```dotenv
# backend/.env
FRONTEND_URL="http://localhost:3000"
```

Do not include an API path or use a different spelling or port than the frontend's browser origin.

Set the frontend backend URL with a trailing slash:

```dotenv
# frontend/.env
NEXT_PUBLIC_BACKEND_URL="http://localhost:4500/"
```

For production, use the public HTTPS origins.

### A third-party endpoint is disabled

Set the credential pair required by the endpoint:

| Feature | Required variables |
|---|---|
| Reddit API/OAuth | `REDDIT_ID`, `REDDIT_SECRET` |
| Twitch | `TWITCH_ID`, `TWITCH_SECRET` |
| Discord | `DISCORD_TOKEN` |
| Weather | `WEATHER_TOKEN` |
| Rainbow Six Siege | `R6_EMAIL`, `R6_PASSWORD` |
| Steam | `STEAM_TOKEN` |
| Fortnite | `FORTNITE_TOKEN` |
| Riot Games | `RIOT_TOKEN` |

Restart the backend after changing environment variables.

## Frontend environment variables

### `NEXT_PUBLIC_COMPANY_NAME.trim is not a function`

Set a non-empty value in `frontend/.env`:

```dotenv
NEXT_PUBLIC_COMPANY_NAME="Egglord"
```

Set the same value in `backend/.env`.

### Database connection fails

- Verify `DATABASE_URL` uses `mysql://username:password@host:3306/database`.
- Generate the schema and apply migrations.
- Confirm frontend and backend use the same database.
- URL-encode reserved password characters.

### Socket.IO cannot connect

Verify `NEXT_PUBLIC_BACKEND_URL` is browser-reachable and includes a trailing slash. Confirm the backend has allowed the exact frontend origin through `FRONTEND_URL`.

### Discord login redirects to the wrong place

Set:

```dotenv
BETTER_AUTH_URL="http://localhost:3000"
DISCORD_CLIENT_ID="<Discord application client ID>"
DISCORD_CLIENT_SECRET="<Discord application client secret>"
```

Register this redirect in the Discord application:

```text
http://localhost:3000/api/auth/callback/discord
```

For production, replace the origin with the public HTTPS frontend origin. Restart or rebuild the frontend after changing public environment variables.

### Backend API requests are unauthenticated

Set `NEXT_PUBLIC_COMPANY_NAME` and `BETTER_AUTH_SECRET` identically in the frontend and backend. Both applications must also use the same database.

The Better Auth cookie prefix is derived from `NEXT_PUBLIC_COMPANY_NAME`, so mismatched names produce a cookie name that the backend does not recognize.

### Internal audit-log requests fail

Set the same `BETTER_AUTH_SECRET` in both applications. The backend validates:

```text
Authorization: Bearer <BETTER_AUTH_SECRET>
```

For container or private-network deployments, set `BACKEND_INTERNAL_URL` to a backend URL reachable from the frontend server:

```dotenv
BACKEND_INTERNAL_URL="http://api:4500/"
```

### Reddit OAuth returns `503`

Set both `REDDIT_ID` and `REDDIT_SECRET`. Register the callback for the configured frontend origin:

```text
# Local
http://localhost:3000/api/admin/reddit/callback

# Production
https://app.example.com/api/admin/reddit/callback
```
