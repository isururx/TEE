# Build the Vite application from its existing Tee/ directory.
FROM node:22-alpine AS builder

WORKDIR /workspace/Tee

COPY Tee/package.json Tee/package-lock.json ./
RUN npm ci

COPY Tee/ ./
ARG VITE_API_BASE_URL=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

# Serve the production build with Nginx.
FROM nginx:1.27-alpine

COPY --from=builder /workspace/Tee/dist /usr/share/nginx/html
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
