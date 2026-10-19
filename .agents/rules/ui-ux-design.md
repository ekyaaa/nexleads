---
description: Enforces Venturo brand design tokens, color palette (#009BAD, #0A0B0E), concave sidebar geometry, and visual parity.
trigger: model_decision
---

# UI/UX & Aesthetics Design Rules

## 1. Visual Baseline & Zero Redesign Policy
- Architectural tasks are NOT redesign tasks.
- Maintain 100% visual parity with existing prototype screens.
- NEVER alter brand colors, border radiuses, typography sizes, shadows, or responsive layout proportions without explicit user instruction.

## 2. Venturo Design Tokens
- **Brand Primary Teal**: `#009BAD` (Primary accent)
  - Soft tint: `#009BAD`/10, `#E0F4F6` (light teal surface)
  - Deep teal: `#00636F` (text on light teal)
- **Secondary Accent Mint**: `#A4D977` (secondary badges and glowing gradients)
- **Outer Frame Background**: `#0A0B0E` (Obsidian canvas behind white layout)
- **Floating Main Canvas**: `#FFFFFF` with `rounded-[32px]` on `lg:` viewports.
- **Active Navigation Item**: Solid `#121417` (Dark charcoal/black) with white icon and text.
- **Neutral Stone Palette**: Stone-50 (`#FAFAF9`) to Stone-900 (`#1C1917`).

## 3. Concave Curved Sidebar Geometry
- **Concave Sliding Tab**:
  - Active tab blends seamlessly into the white canvas using top and bottom SVG cutout fillets (`#FFFFFF`).
  - Pin/Lock toggle button is located immediately to the right of the brand title "NexLeads".
  - Tab transition must use hardware-accelerated transforms: `transform: translateY(...)` with `cubic-bezier(0.2, 0, 0, 1)`.
  - NEVER delete or distort SVG cutout curves or canvas overlap margins.

## 4. SPA Transitions & Feedback
- Page transitions trigger a top request progress line:
  - 2.5px bar: `bg-gradient-to-r from-[#009BAD] via-[#48CAE4] to-[#A4D977] animate-loading-bar`.
  - Page bodies use `animate-page-enter` for smooth entrance.
- Status mutations (e.g. marking a lead resolved) must display the floating micro-toast (`#181A20`) with `role="status"` and `aria-live="polite"`.

## 5. Mandatory Skeleton Loading & Forbidden Circular Spinners
- **Content-Aware Skeletons**: Every UI component that fetches or waits for asynchronous API data MUST display a shimmering skeleton placeholder (`animate-pulse bg-stone-200/70`) matching the exact layout, dimensions, border-radius, and geometry of the loaded card/view.
- **STRICTLY FORBIDDEN**: Generic circular loading spinners (e.g. rotating SVG circles, spinner wheels) for content areas. Never use circular loaders where cards, tables, or charts are expected.
- **Layout Shift Prevention**: Skeletons must strictly preserve padding, border-radius, height, and grid gaps to guarantee zero Cumulative Layout Shift (CLS) when data resolves.

## 6. Mandatory Component Reuse & No Ad-Hoc Primitives
- **Existing Component First**: ALWAYS check and reuse existing components from `@/shared/ui` (`BrandLogo`, `StatusBadge`, `ActionButton`, `IconButton`, `Skeleton`) or feature subcomponents. NEVER write raw HTML elements with ad-hoc Tailwind classes or custom CSS when an existing component can fulfill the role.
- **Strict Confirmation Before Creating New Components**: If no matching component exists in the codebase:
  1. DO NOT implement an ad-hoc inline HTML/Tailwind workaround.
  2. PROMPT and CONFIRM with the user first, specifying the missing UI element and proposing to create a standardized reusable component in `@/shared/ui/`.
  3. Only proceed with creating the component after explicit user confirmation.


