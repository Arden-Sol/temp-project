FROM node:26-bookworm-slim AS build
RUN npm install -g --allow-scripts=pnpm pnpm@12.4.2
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --frozen-lockfile --filter api...
COPY apps/api apps/api
RUN pnpm --filter api build
RUN pnpm --filter api deploy --prod /out
RUN cp -a apps/api/dist /out/dist

FROM node:26-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /out ./
COPY --from=build /app/apps/api/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/apps/api/src/prisma ./src/prisma
COPY --from=build /app/apps/api/migrations ./migrations
EXPOSE 4000
CMD ["node", "dist/main.js"]