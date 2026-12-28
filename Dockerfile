# ---------- Stage 1: Build ----------
FROM node:22-alpine AS builder

WORKDIR /app

# Copy and install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy rest of the code
COPY . .

# Build Next.js app
RUN npm run build

# ---------- Stage 2: Run ----------
FROM node:22-alpine

WORKDIR /app

# Copy only necessary files for running
COPY --from=builder /app/.next .next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/tsconfig.json ./
COPY --from=builder /app/postcss.config.mjs ./
COPY --from=builder /app/eslint.config.mjs ./
COPY --from=builder /app/components.json ./components.json

# Install production dependencies only
RUN npm install --omit=dev --legacy-peer-deps

EXPOSE 3003
CMD ["npm", "start", "--", "-p", "3003"]


