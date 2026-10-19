---
description: Enforces FSD-lite layer boundaries, import direction, runtime Zod DTO contracts, and pure domain rules.
trigger: model_decision
---

# Frontend Architecture & Boundary Rules

## 1. Layer Hierarchy (FSD-Lite)
```text
src/
├── app/         # Composition root, routing, shell layout, global providers
├── features/    # Isolated functional business slices (leads, analytics, wallets, etc.)
└── shared/      # Domain-agnostic primitives (ui, api client, tokens, config)
```

## 2. Dependency Invariants
- **Unidirectional Flow**: `app` ➔ `features` ➔ `shared`.
- **PROHIBITED**: `shared/**` importing from `features/**` or `app/**`.
- **PROHIBITED**: Direct internal deep-imports between features (e.g. `import from '@/features/A/ui/...'` inside `features/B/`).
- **Public API**: External modules must import features only via `features/<name>/index.ts`. Internal files inside the same feature may use relative paths.

## 3. Slice Organization
- **`api/`**: Endpoint functions, Zod runtime DTO contracts (`*.contracts.ts`), and mappers (`*.mapper.ts`).
- **`model/`**: Domain types (`*.types.ts`), pure business rules (`*.rules.ts`).
- **`ui/`**: Feature-specific presentational components.
- **`__tests__/`**: Unit & contract test specs.
- **`index.ts`**: Explicit public export boundary.

## 4. Data Flow & Contract Boundary
1. **Untrusted Data Boundary**: Treat all external payloads (network responses, query params, local storage) as `unknown`. Validate at boundary with Zod (`*.contracts.ts`).
2. **DTO vs Domain Model**: DTO shapes are decoupled from UI Domain Models via `*.mapper.ts`. UI components must never parse raw DTOs or trigger raw fetch calls.
3. **Pure Business Logic**: Extract filtering, status transitions, and metric calculations into pure functions in `*.rules.ts` for headless testability.
4. **No Premature Abstractions**: Avoid generic repository layers (`BaseRepository<T>`), service locators, or empty folders.
