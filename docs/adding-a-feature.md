# Guide: Adding a New Feature

Ikuti panduan terstruktur ini saat menambahkan fitur baru ke NexLeads:

## Step 1: Definisikan Folder Feature
Buat folder di `src/features/<feature-name>/`:
- `api/` (jika ada komunikasi data/backend)
- `model/` (tipe dan business logic)
- `ui/` (komponen presentasional)
- `__tests__/` (pengujian fungsional)
- `index.ts` (public API export)

## Step 2: Buat Contracts & DTO
Buat schema validasi runtime di `api/<feature>.contracts.ts`:
```ts
import { z } from 'zod'

export const sampleDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
})

export type SampleDto = z.infer<typeof sampleDtoSchema>
```

## Step 3: Domain Model & Pure Rules
Buat tipe domain dan fungsi murni di `model/<feature>.types.ts` dan `model/<feature>.rules.ts`:
```ts
export interface SampleItem {
  id: string
  displayName: string
}

export function filterActiveItems(items: SampleItem[]): SampleItem[] {
  return items.filter(/* logic */)
}
```

## Step 4: UI Presentation
Buat view utama di `ui/<Feature>View.tsx`.
Gunakan primitives dari `@/shared/ui` (`BrandLogo`, `StatusBadge`, `ActionButton`).

## Step 5: Unit Test & E2E Integration
1. Buat unit test di `__tests__/<feature>.rules.test.ts` untuk menguji pure functions.
2. Tambahkan modular Playwright test di `tests/e2e/modules/<feature>.spec.ts`.
3. Jika merupakan flow kritis bisnis, hubungkan ke `tests/e2e/master-journey.spec.ts`.

## Step 6: Public Export & Route Composition
Ekspor view di `index.ts`:
```ts
export { SampleView } from './ui/SampleView'
```
Daftarkan path navigasi di `src/app/router.ts` dan render di `src/app/App.tsx`.
