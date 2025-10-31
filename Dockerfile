# ===== Сборка TypeScript =====
FROM node:20-alpine AS builder

RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    build-essential \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ===== Продукционный контейнер =====
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# копируем скомпилированный код и нужные директории
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/views ./views
COPY --from=builder /app/public ./public

# создаём директории для runtime
RUN mkdir -p /app/uploads /app/data

EXPOSE 3000
CMD ["node", "dist/main.js"]
