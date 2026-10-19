# NexLeads — Coding Agent Rules

## Core Repository Map
- **Shell & Routing**: `apps/web/src/app/` (`App.tsx`, `router.ts`, `layout/`)
- **Feature Slices**: `apps/web/src/features/<name>/` (`api/`, `model/`, `ui/`, `index.ts`)
- **Shared Primitives**: `apps/web/src/shared/` (`ui/`, `api/`, `config/`, `styles/tokens.css`)
- **Backend Modules**: `apps/api/src/modules/`
- **E2E Tests**: `tests/e2e/modules/` & `tests/e2e/master-journey.spec.ts`

## Strict Invariants
1. `shared/**` MUST NEVER import from `features/**` or `app/**`.
2. NO deep imports between internal features; interact only via public `index.ts` or `app/`.
3. All external data MUST be runtime-validated with Zod schemas in `api/*.contracts.ts`.
4. Pure business algorithms MUST reside in `model/*.rules.ts`, never in JSX components.
5. ZERO visual regressions: preserve Venturo palette (`#009BAD`, `#0A0B0E`, stone), concave sidebar curve, and SPA routing.
6. MANDATORY Skeleton Loading: All data-fetching UI MUST provide a custom layout-matching skeleton loading state. Generic circular spinners are STRICTLY FORBIDDEN for content loading.
7. MANDATORY Component Reuse: ALWAYS reuse existing components (`@/shared/ui` or feature subcomponents). NEVER write raw HTML/ad-hoc Tailwind primitives. If no matching component exists, MUST confirm with the user first before creating one.

## Quality Gates & Commands
- Dev: `pnpm --filter web dev` | Build: `pnpm --filter web build` | Lint: `pnpm --filter web lint`
- Tests: `pnpm test:unit` | `pnpm test:e2e` | `pnpm test:master` | All: `pnpm test`
- Specialized runbooks: see skills `nexleads-testing` and `nexleads-feature`.
