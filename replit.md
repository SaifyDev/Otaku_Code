# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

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
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Artifacts

### Otaku Outburst (/)
- Anime-themed e-commerce homepage for "Otaku Outburst" t-shirt brand
- Presentation-first app — no backend, all static content
- Features: infinite scrolling ticker, split-screen hero with SVG chibi mascot, product grid with power level bars, quiz banner, Instagram fan feed, manga-panel footer
- Colors: neon pink (#FF007F), electric purple (#B000FF), cyber cyan (#00FFCC) on midnight black (#0B0B1A)
- AI-generated product images stored in `artifacts/otaku-outburst/public/images/`
- Font: Space Mono

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
