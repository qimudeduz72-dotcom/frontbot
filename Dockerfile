# ===== Сборка TypeScript =====
FROM node:20-alpine AS builder

RUN apk add --no-cache \
    python3 \
    python3-dev \
    make \
    g++ \
    bash \
    git \
    && ln -sf python3 /usr/bin/python

WORKDIR /app
COPY package*.json ./

# Устанавливаем ВСЕ зависимости для сборки
RUN npm ci

COPY . .

# Собираем TypeScript
RUN npm run build

# ===== Продакшн-зависимости =====
FROM node:20-alpine AS deps

RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    && ln -sf python3 /usr/bin/python

WORKDIR /app
COPY package*.json ./

# Устанавливаем только продакшн-зависимости
RUN npm ci --omit=dev

# ===== Продукционный контейнер =====
FROM node:20-alpine

WORKDIR /app

# Копируем package.json для документации
COPY package*.json ./

# Копируем ТОЛЬКО продакшн node_modules
COPY --from=deps /app/node_modules ./node_modules

# Копируем скомпилированный код и нужные директории
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/views ./views
COPY --from=builder /app/public ./public

# Создаём директории для runtime
RUN mkdir -p /app/uploads /app/data

EXPOSE 3000
CMD ["node", "dist/main.js"]