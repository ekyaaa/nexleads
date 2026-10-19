---
name: nexleads-testing
description: Comprehensive workflow guide for executing, debugging, and authoring modular and Master Playwright E2E tests, as well as Vitest unit/contract tests for NexLeads.
---

# NexLeads Testing Workflow Runbook

Use this skill when running test verification, diagnosing test failures, or adding new test coverage for NexLeads features.

## 1. Quick Test Commands
```bash
# Run Vitest unit & contract tests (frontend & backend)
pnpm test:unit

# Run all modular Playwright E2E specs
pnpm test:e2e

# Run the Master Critical User Journey E2E test
pnpm test:master

# Run unified quality gate (Unit + Master E2E)
pnpm test

# Run a specific modular spec
pnpm exec playwright test tests/e2e/modules/leads.spec.ts

# Run Playwright in UI mode for interactive debugging
pnpm exec playwright test --ui
```

## 2. Test Architecture Overview
1. **Vitest Unit & Contract Tests (`apps/web/src/features/*/__tests__/`)**:
   - Validates Zod schemas (`*.contracts.test.ts`) against well-formed and malformed DTOs.
   - Tests pure domain algorithms (`*.rules.test.ts`) headlessly without rendering overhead.
2. **Modular E2E Tests (`tests/e2e/modules/*.spec.ts`)**:
   - `navigation.spec.ts`: Sidebar interaction, URL pushState, popstate Back/Forward, reload persistence.
   - `leads.spec.ts`: Tab filtering, card metadata, detail modal open/close, resolve toggle, and micro-toast.
   - `analytics.spec.ts`: KPI metric cards, Sessions Overview SVG spline chart, platforms, radar & gauges.
   - `wallets.spec.ts`: Balance overview cards, recent wallet transactions.
   - `settings.spec.ts`: Workspace settings, Venturo brand styling integration toggle, customer support.
3. **Master Test Suite (`tests/e2e/master-journey.spec.ts`)**:
   - Verifies the integrated multi-module journey in a single session:
     `Dashboard -> Leads Tab Filter -> Inspect Detail Modal -> Mark Qualified -> Wallets -> Settings -> Page Reload Persistence -> Back Navigation`.

## 3. Step-by-Step: Adding a New Modular Test Spec
1. Create `tests/e2e/modules/<feature>.spec.ts`.
2. Import `test` and `expect` from `../fixtures/test-base`.
3. Use accessible locators (`page.getByRole(...)`, `page.getByText(..., { exact: true })`).
4. Avoid `waitForTimeout()`; use auto-retrying web-first assertions.
5. If the flow is critical to core user conversions, add a step in `tests/e2e/master-journey.spec.ts`.

## 4. Debugging Test Failures
- **Strict Mode Violations**: If `getByText('...')` matches multiple elements (e.g. heading + description), use `page.getByRole('heading', { name: '...', exact: true })`.
- **Accessible Name Mismatches**: If a button has an `aria-label`, Playwright matches against the `aria-label`, not the inner text. Ensure `aria-label` matches expected user state.
- **Trace Viewer**: Inspect failed test traces in `test-results/` with `pnpm exec playwright show-trace test-results/.../trace.zip`.
