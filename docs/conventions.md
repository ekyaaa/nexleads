# Coding & Naming Conventions

## 1. Naming Conventions
- **Komponen UI**: `PascalCase.tsx` (contoh: `LeadsView.tsx`, `LeadCard.tsx`, `BrandLogo.tsx`).
- **Files Teknis**: `kebab-case.suffix.ts` (contoh: `lead.contracts.ts`, `lead.mapper.ts`, `lead.rules.ts`, `http-client.ts`).
- **Domain Types / Interfaces**: `PascalCase` (contoh: `Lead`, `LeadPriority`, `TabItem`).
- **Functions & Hooks**: `camelCase` (contoh: `filterLeadsByTab`, `computeTabCounts`, `useLeads`).
- **Test Files**: `*.test.ts` (unit/contracts) atau `*.spec.ts` (Playwright E2E).

## 2. State Management Categorization
Pilih tempat state sesuai sifat datanya:
1. **Server State**: Data API/remote dipelihara di layer API/fetcher.
2. **URL State**: Tab/filter yang dapat di-share disinkronkan ke URL atau path.
3. **Form State**: Disimpan dekat dengan form (local state) dan divalidasi via Zod.
4. **Local UI State**: `useState` / `useReducer` untuk toggle modal, active row, dropdown.
5. **Global App State**: Dibatasi hanya untuk layout & active route (`App.tsx`).

## 3. Pure Business Rules
- Aturan filtering dan transformasi data dilarang di-hardcode dalam inline callback JSX.
- Selalu pisahkan ke fungsi murni yang dapat dites tanpa me-render React (`*.rules.ts`).

## 4. UI Loading States & Skeletons
- Seluruh komponen yang melakukan asynchronous data fetching wajib memiliki skeleton loading state (`<Component>Skeleton.tsx`).
- Gunakan shared primitive `@/shared/ui/Skeleton` dengan shimmer halus `animate-pulse bg-stone-200/70`.
- DILARANG menggunakan circular spinner biasa (rotating SVG circle) untuk memuat konten.
- Geometri skeleton harus meniru persis dimensi, padding, border radius, dan grid komponen final guna mencegah Cumulative Layout Shift (CLS).

## 5. Mandatory Component Reuse & Confirmation Protocol
- SELALU gunakan dan gunakan kembali komponen yang sudah ada dari `@/shared/ui` (`BrandLogo`, `StatusBadge`, `ActionButton`, `IconButton`, `Skeleton`) atau subkomponen fitur.
- DILARANG membuat elemen HTML mentah dengan styling ad-hoc Tailwind atau custom CSS jika sudah tersedia komponen yang setara.
- Protokol Komponen Baru: Jika komponen yang dibutuhkan belum tersedia di codebase, agent WAJIB bertanya dan mengonfirmasi kepada user terlebih dahulu untuk menanyakan apakah ingin dibuatkan komponen baru yang dapat digunakan kembali sebelum mengeksekusi kode.


