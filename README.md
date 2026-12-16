# Fieldnote deployment monitor

A React dashboard backed by an API and PostgreSQL. Dashboard health checks are saved to the `health_checks` table.

## Run locally for development

```sh
cp .env.example .env
npm install
npm run api
```

In a second terminal, start the Vite frontend:

```sh
npm run dev
```

Start PostgreSQL before the API with `docker compose up -d db`. The API creates its table on startup. Vite proxies `GET /health` and `/api/*` to the API on port `3000`.

## Run the full stack

```sh
cp .env.example .env
docker compose up --build
```

Open `http://localhost:8080`. PostgreSQL data is kept in the `postgres_data` volume. Use `docker compose down` to stop the stack without deleting the data.

`GET /health` checks the database and records a row. `GET /api/health-checks` returns the latest checks (up to 100). Internal container probes use `/ready` and do not add history rows.

The checked-in `.env.example` contains local development values only. Change `POSTGRES_PASSWORD` to a strong secret before deploying anywhere beyond a local machine.