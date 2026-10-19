---
description: Enforces Playwright E2E testing invariants, resilient semantic locators, web-first auto-retrying assertions, and zero arbitrary sleep.
trigger: model_decision
---

# Playwright E2E Testing Invariants

## 1. Test Architecture
- **Modular Specs (`tests/e2e/modules/*.spec.ts`)**: Isolated domain tests (`navigation`, `leads`, `analytics`, `wallets`, `settings`).
- **Master Test Suite (`tests/e2e/master-journey.spec.ts`)**: Sequential end-to-end user journey across all integrated modules in a single browser session.

## 2. Locator Resilience
1. **User-Facing Accessible Roles (Top Priority)**:
   - `page.getByRole('button', { name: 'Direct / Campaigns' })`
   - `page.getByRole('heading', { name: 'Monster Energy', exact: true })`
   - `page.getByRole('dialog')`
2. **Text / Placeholder Matching**:
   - `page.getByText('Monster Energy', { exact: true })`
   - `page.getByPlaceholder('Search ...')`
3. **Explicit Test IDs (For dynamic items)**:
   - `page.getByTestId('lead-card-lead-01')`
4. **STRICTLY PROHIBITED**:
   - Brittle XPaths (`//div[2]/div/span[1]`).
   - Volatile CSS utility class selectors (`.px-3\\.5.py-1\\.5.rounded-full`).

## 3. Waiting & Assertions
- **NO ARBITRARY DELAYS**: Never use `page.waitForTimeout()`.
- **Web-First Assertions**: Always use auto-retrying assertions:
  ```ts
  await expect(page.getByRole('status')).toContainText('marked as Resolved')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page).toHaveURL(/.*\/leads/)
  ```

## 4. Execution Commands
- Unit tests: `pnpm test:unit`
- Modular E2E: `pnpm test:e2e`
- Master Journey: `pnpm test:master`
- All quality gates: `pnpm test`
