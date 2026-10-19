---
name: nexleads-feature
description: Step-by-step SOP for scaffolding or refactoring a feature slice in NexLeads adhering to FSD-lite architecture (contracts, mappers, domain rules, UI primitives, and routing).
---

# NexLeads Feature Scaffolding Runbook

Use this skill when introducing a new feature slice, decomposing inline logic into modular architecture, or refactoring existing components.

## 1. Feature Slice Structure
Create the feature slice inside `apps/web/src/features/<feature-name>/`:
```text
src/features/<feature-name>/
├── api/
│   ├── <name>.contracts.ts   # Zod runtime schemas & inferred DTO types
│   ├── <name>.mapper.ts      # DTO -> Domain Model transformations
│   └── <name>.api.ts         # Data fetching / isolated mock provider
├── model/
│   ├── <name>.types.ts       # Domain model interfaces & enums
│   └── <name>.rules.ts       # Pure business logic & calculation functions
├── ui/
│   ├── <Name>View.tsx        # Main feature view composition
│   └── <SubComponent>.tsx    # Reusable feature subcomponents
├── __tests__/
│   ├── <name>.contracts.test.ts # Zod schema boundary tests
│   └── <name>.rules.test.ts     # Pure domain rules unit tests
└── index.ts                  # Explicit public export boundary
```

## 2. Step-by-Step Implementation Sequence

### Step 1: Define Runtime Contracts (`api/<name>.contracts.ts`)
```ts
import { z } from 'zod'

export const itemDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(['active', 'archived']),
})

export const itemListDtoSchema = z.array(itemDtoSchema)
export type ItemDto = z.infer<typeof itemDtoSchema>
```

### Step 2: Define Domain Model & Rules (`model/`)
- In `<name>.types.ts`: Define clean domain interfaces.
- In `<name>.rules.ts`: Implement pure functions (filtering, status changes, metric aggregation).
```ts
export function filterActiveItems(items: Item[]): Item[] {
  return items.filter((item) => item.status === 'active')
}
```

### Step 3: Implement Presentational UI & Skeleton Loading (`ui/`)
- Build `<Name>View.tsx` and subcomponents.
- **MANDATORY Component Reuse**: ALWAYS prioritize and reuse existing domain-agnostic primitives from `@/shared/ui` (`BrandLogo`, `StatusBadge`, `ActionButton`, `IconButton`, `Skeleton`).
- **FORBIDDEN Ad-Hoc Styling**: NEVER write raw HTML elements (e.g. raw `<button>`, `<input>`, custom badge containers) with ad-hoc Tailwind classes or inline CSS when a shared component exists.
- **Missing Component Protocol**: If a required UI component does NOT exist in `@/shared/ui` or feature subcomponents, DO NOT invent an ad-hoc inline solution. Prompt and confirm with the user first before creating a new component.
- **MANDATORY Skeleton Loading**: For any asynchronous data fetching, implement a matching `<Component>Skeleton.tsx` using the `Skeleton` primitive that matches the exact layout, aspect ratio, border radius, and grid structure of the loaded item.
- **NEVER** use generic circular spinners (`animate-spin` circle SVGs) for loading content.
- Delegate business logic to `*.rules.ts`; never mix raw HTTP or complex algorithms into JSX rendering.

### Step 4: Write Unit & Contract Tests (`__tests__/`)
- Verify Zod schema parsing handles both valid and invalid input.
- Verify pure domain rules headlessly using Vitest:
```bash
pnpm test:unit
```

### Step 5: Expose Public API & Connect Shell Routing
1. In `index.ts`: Export ONLY public components and types needed by other layers:
   ```ts
   export { MyFeatureView } from './ui/MyFeatureView'
   export type { Item } from './model/my-feature.types'
   ```
2. In `apps/web/src/app/router.ts`: Add navigation ID and route path.
3. In `apps/web/src/App.tsx`: Import the public view and render inside the switch statement.
4. Add modular E2E spec in `tests/e2e/modules/<feature>.spec.ts`.
