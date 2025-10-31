# ===== Сборка TypeScript =====
FROM node:20 AS builder

# Устанавливаем инструменты сборки
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    build-essential \
    make \
    g++ \
    git \
    bash \
    && rm -rf /var/lib/apt/lists/* \
    && ln -sf python3 /usr/bin/python

WORKDIR /app
COPY package*.json ./

# Устанавливаем ВСЕ зависимости для сборки
RUN npm ci

COPY . .

# Собираем TypeScript
RUN npm run build

# ===== Продакшн-зависимости =====
FROM node:20 AS deps

RUN apt-get update && apt-get install -y \
    python3 \
    build-essential \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/* \
    && ln -sf python3 /usr/bin/python

WORKDIR /app
COPY package*.json ./

# Устанавливаем только продакшн-зависимости
RUN npm ci --omit=dev

# ===== Продукционный контейнер =====
FROM node:20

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
