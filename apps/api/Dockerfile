FROM node:22-alpine AS build
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @tactiscope/shared build && pnpm --filter @tactiscope/tactics-core build
RUN pnpm --filter @tactiscope/api prisma:generate && pnpm --filter @tactiscope/api build

FROM node:22-alpine
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY --from=build /repo /repo
WORKDIR /repo/apps/api
ENV API_PORT=3001
EXPOSE 3001
HEALTHCHECK --interval=10s --timeout=3s --retries=8 CMD wget -qO- http://127.0.0.1:3001/health || exit 1
CMD ["sh", "-c", "pnpm prisma:push && pnpm seed && node dist/main.js"]
