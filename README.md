# Fieldnote deployment monitor

A React dashboard deployed to Vercel, with serverless API functions and PostgreSQL hosted by Supabase. Dashboard health checks are saved to `public.health_checks`.

## Supabase setup

1. In Supabase, open **Project Settings > Database > Connection string** and select **Transaction pooler**.
2. Copy the connection string into `DATABASE_URL` in the Vercel project's environment variables. URL-encode special characters in the password and preserve Supabase's `supa` query parameter. The API adds `uselibpqcompat=true&sslmode=require` in code.
3. This mode encrypts the database connection but does not validate the server certificate identity. For certificate verification, use Supabase's CA certificate with `sslmode=verify-full` instead.
4. Before the first deploy, run `supabase/migrations/20261216000000_create_health_checks.sql` once in the Supabase SQL Editor.

The Vercel functions do not run database migrations automatically. Apply later migration files to Supabase before deploying code that depends on them.

## Deploy to Vercel

Import the repository into Vercel and deploy with the Vite defaults (`npm run build`, output directory `dist`). Add `DATABASE_URL` to the Vercel project's Production and Preview environments as needed, then redeploy after setting it. Vercel serves `/api/health` and `/api/health-checks` from the functions in `api/`.

## Run locally

```sh
cp .env.example .env
npm install
```

Set `DATABASE_URL` in `.env`, apply the migration to Supabase, then start the local API and frontend in separate terminals:

```sh
npm run api
```

In another terminal:

```sh
npm run dev
```

The local Vite server proxies `/api/*` to the Express API on port `3000`.

`GET /api/health` checks the database and records a row. `GET /api/health-checks` returns the latest checks (up to 100).

Do not commit `.env` or expose `DATABASE_URL` to browser code. It is only read by server-side API functions.