---
sidebar_position: 5
---

# Migrating v1 to v2

Migrating v1 to v2 requires exporting the v1 database before installing or switching to the v2 database schema.

## Prerequisites

- Install the v2 repository dependencies with pnpm.
- Run the export and seed commands from `backend/`.
- Back up both databases before migration.
- Ensure the v1 database tables contain `User` and `UserHistory`. The seed script expects both exported JSON files.

## 1. Export the v1 database

Configure `backend/.env` with `DATABASE_URL` pointing to the **v1 database**.

Run:

```bash
pnpm exec tsx prisma/export.ts
```

`prisma/export.ts` reads every base table from the database selected by `DATABASE_URL` and writes one JSON file per table to:

```text
backend/database-export/
```

The migration seed requires at least:

```text
backend/database-export/User.json
backend/database-export/UserHistory.json
```

Keep the complete `database-export/` directory. Do not edit the exported values unless the source data is known to require cleanup.

## 2. Prepare the v2 database

Back up the v1 database, then change `backend/.env` so `DATABASE_URL` points to the **new, v2 database**.

Generate the Prisma client and create the v2 schema:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate dev --name init
```

For a deployment where migrations are already present, use:

```bash
pnpm exec prisma migrate deploy
pnpm exec prisma generate
```

The v2 database must be empty or newly migrated before the legacy seed runs.

## 3. Seed the v2 database

Run the configured Prisma seed:

```bash
pnpm exec prisma db seed
```

This executes `prisma/seed.ts`, defined in `prisma.config.ts`, against the v2 `DATABASE_URL`.

The seed:

- Converts v1 users into v2 users and Better Auth Discord accounts.
- Preserves v1 API keys and user roles.
- Converts v1 user history records to v2 endpoint history.
- Updates renamed endpoints from `/api/games/mc` to `/api/games/minecraft` and `/api/info/reddit` to `/api/socials/reddit`.
- Deletes existing v2 endpoint rows before recreating endpoint paths from the exported history.

The seed is therefore intended for migration, not as a repeatable seed on an existing v2 database.

## 4. Verify the migration

Check migration status:

```bash
pnpm exec prisma migrate status
```

Open Prisma Studio and confirm that users, Discord accounts, API keys, endpoints, and user history are present:

```bash
pnpm db
```

Then run the backend against the v2 database and verify authentication and API history before removing the v1 database or its backup.