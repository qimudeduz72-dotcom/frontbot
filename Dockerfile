# ===== Сборка TypeScript =====
FROM node:20-alpine AS builder

RUN apk add --no-cache \
    python3 \
    python3-dev \
    make \
    g++ \
    bash \
    git \
    && python3 -m ensurepip \
    && pip3 install --no-cache --upgrade pip \
    && ln -sf python3 /usr/bin/python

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
