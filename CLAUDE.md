# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

All commands run from the project root (which contains `package.json`):

```bash
npm install               # Install dependencies
npm run dev               # Dev server on http://localhost:9002 (Turbopack)
npm run build             # Production build
npm run start             # Production server
npm run lint              # ESLint
npm run typecheck         # TypeScript type checking
npm run genkit:dev        # Genkit AI development flow
npm run genkit:watch      # Genkit AI watch mode
```

There is no test runner configured.

## Architecture

**Next.js 15 App Router** application for visualizing CEDEX cell culture analysis data (glucose and mAbs measurements). Uses React 19, TypeScript (strict mode), Tailwind CSS, and shadcn/ui components.

### Data Flow

1. **CSV Upload** (`src/components/cedex/file-uploader.tsx`) — Parses CSV files with two modes: a complex CEDEX-specific format (extracts 8 records per row from position-based fields) and a generic header-based format. Auto-detects delimiters (comma/semicolon/tab).
2. **State Management** (`src/components/cedex/dashboard.tsx`) — Central component holding `allData` (CedexData[]) and filter state. Filtering uses `useMemo` for derived `filteredData`.
3. **Visualization** — Tab-based switching between table view (`cedex-data-table.tsx`) and Recharts bar chart (`cedex-data-chart.tsx`) with dual Y-axes.
4. **Persistence** (`src/lib/actions.ts`) — Server action writes to Firestore via batch writes. Document IDs follow `${project}-${sampleId}-${date}` pattern with merge mode.

### Key Data Type

`CedexData` in `src/lib/types.ts`: id, batchId, cedexNr, clone, project, sampleId, analysisType, date (ISO 8601), glucose (number), mabs (number).

### Project Layout

- `src/app/` — Single page app (App Router). `page.tsx` renders Dashboard.
- `src/components/cedex/` — Domain components: dashboard, header, file-uploader, filter-controls, data-table, data-chart.
- `src/components/ui/` — shadcn/ui primitives (37+ components). Managed by shadcn CLI.
- `src/lib/` — Types, Firebase init, Firestore server actions, utilities.
- `src/hooks/` — `use-toast`, `use-mobile`.
- `src/ai/` — Google Genkit integration (Gemini 2.5 Flash). Currently minimal.

### Styling

Tailwind CSS with CSS variables for theming. Custom color scheme: primary soft blue (#90AFC5), accent teal (#2A9D8F). Dark mode supported. Configured in `tailwind.config.ts`.

### Path Alias

`@/*` maps to `./src/*` (configured in `tsconfig.json`).

## Environment Variables

Firebase config via `.env.local`: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`. Firebase gracefully degrades if not configured.

## Deployment

Firebase App Hosting (`apphosting.yaml`, maxInstances: 1).

## Conventions

- Server actions use `'use server'` directive; UI components use `'use client'`
- Build config ignores TypeScript and ESLint errors (`next.config.ts`)
- shadcn/ui components use Radix UI primitives with Lucide icons
- Form validation uses React Hook Form + Zod
