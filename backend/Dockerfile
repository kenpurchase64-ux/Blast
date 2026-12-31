# Multi-stage build: reproducible on Railway, Render, Fly.io, or any Docker
# host. The build stage compiles NestJS; the runtime stage ships only
# production dependencies and the compiled output.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main.js"]
