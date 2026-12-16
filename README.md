# Fieldnote deployment test

A small React dashboard for checking that a deployment is serving the app and its health endpoint.

## Run locally

```sh
npm install
npm run dev
```

Vite serves `GET /health` as JSON: `{"status":"healthy"}`.

## Build and preview

```sh
npm run build
npm run preview
```

The Vite preview server also provides `GET /health`.

## Run as a container

```sh
docker build -t fieldnote-deploy-test .
docker run --rm -p 8080:80 fieldnote-deploy-test
```

Open `http://localhost:8080`. The container exposes port `80`, serves the production build through Nginx, and reports `{"status":"healthy"}` at `/health`. Its Docker health check polls that endpoint.