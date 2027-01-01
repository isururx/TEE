# TEE — AI-Based Tea Disease Detection & Estate Management System

This repository contains the React/Vite frontend for TEE. The application source is in `Tee/`.

## Quick start

```bash
cd Tee
npm ci
npm run dev
```

See [Tee/README.md](Tee/README.md) for development, checks, API configuration, and container build instructions.

## Containerization

The repository-root `Dockerfile` builds the frontend and packages the production static files into Nginx. The Nginx configuration in `deploy/nginx.conf` serves React Router routes and proxies `/api/` and `/uploads/` to the backend Compose service.

Build from this repository root:

```bash
docker build -t tee-frontend .
```

The coordinated deployment uses the backend repository's Docker Compose configuration. Follow the deployment documentation in [TEE Backend](https://github.com/isururx/TEE-Backend).

## Related repository

- [TEE Backend](https://github.com/isururx/TEE-Backend)
