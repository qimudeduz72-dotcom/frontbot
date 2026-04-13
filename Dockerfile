FROM node:20-bullseye-slim AS builder
RUN sed -i 's/deb.debian.org/ftp.gwdg.de\/pub\/linux\/debian/g' /etc/apt/sources.list && \
    sed -i 's/security.debian.org/ftp.gwdg.de\/pub\/linux\/debian/g' /etc/apt/sources.list && \
    apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx nest build
FROM node:20-bullseye-slim AS deps
RUN sed -i 's/deb.debian.org/ftp.gwdg.de\/pub\/linux\/debian/g' /etc/apt/sources.list && \
    sed -i 's/security.debian.org/ftp.gwdg.de\/pub\/linux\/debian/g' /etc/apt/sources.list && \
    apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:20-bullseye-slim
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/views ./views
COPY --from=builder /app/public ./public
RUN mkdir -p /app/uploads /app/data
EXPOSE 3000
CMD ["node", "dist/main.js"]
