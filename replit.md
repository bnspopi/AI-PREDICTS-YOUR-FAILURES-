# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Apps

- **AI Predicts Your Failures** (`artifacts/oracle`) — dark Cassandra-style oracle that reads 3 user goals + a stated weakness and returns prophetic failure predictions via Claude. Built with React, Three.js fire particles, Tone.js doom audio, framer-motion scroll unfurls. Demo goals are pre-filled so the user can run end-to-end on first load. Uses Anthropic via Replit AI Integrations (no user API key required).
- **API Server** (`artifacts/api-server`) — Express, exposes `/api/prophecy` calling Claude `claude-sonnet-4-6`.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
