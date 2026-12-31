# TEE — Tea Estate Management System (Frontend)

React 19 + Vite frontend for the TEE AI-Based Tea Disease Detection & Estate Management System.

## Repository layout

The frontend application is located in `Tee/` at the repository root.

## Requirements

- Node.js 22 or later
- npm (use the committed `package-lock.json`)

## Local development

From the repository root:

```bash
cd Tee
npm ci
npm run dev
```

The Vite development server normally starts at `http://localhost:5173`.

## Quality checks

Run from `Tee/`:

```bash
npm run lint
npm test
npm run build
```

## Backend API configuration

The frontend reads `VITE_API_BASE_URL` in `src/services/authFetch.js`.

- Local development default: `http://127.0.0.1:8000`
- Containerized production: leave `VITE_API_BASE_URL` empty so API requests use the same origin and Nginx forwards `/api/` and `/uploads/` to the backend.

Vite environment variables are embedded into the frontend at build time. Do not put secrets in `VITE_*` variables; anything prefixed with `VITE_` is public in the browser bundle.

## Docker image

The repository-root `Dockerfile` builds the app from the existing `Tee/` directory and serves the production build through Nginx. Its Nginx configuration is in `deploy/nginx.conf`.

Build from the repository root:

```bash
docker build -t tee-frontend .
```

Run locally (requires the backend container to be reachable on a Docker network as `backend:8000` for API functionality):

```bash
docker run --rm -p 8080:80 tee-frontend
```

Open `http://localhost:8080` to verify that the frontend static files are served. API functionality requires the backend service.

## Deployment notes

- Do not expose the backend container port publicly; publish only the Nginx frontend port.
- Nginx forwards `/api/` and `/uploads/` to the Compose service named `backend`.
- The production container includes an HTTP health check.
- See the backend repository README for backend environment variables, database requirements, and the coordinated Docker Compose deployment instructions.

## Related repository

- [TEE Backend](https://github.com/isururx/TEE-Backend)
