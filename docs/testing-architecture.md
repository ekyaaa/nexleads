# Testing Architecture & Master Test Suite

Dokumen ini menjelaskan arsitektur pengujian NexLeads (Frontend & Backend) serta cara menghubungkan pengujian modular ke Master Test.

## 1. Piramida & Lapisan Pengujian

```text
                  ┌───────────────────────┐
                  │   Master Test Suite   │  tests/e2e/master-journey.spec.ts
                  │ (Full User Flow E2E)  │  (Runs all modules sequentially)
                  └───────────┬───────────┘
                              │
               ┌──────────────┴──────────────┐
               │ Modular Playwright Specs    │  tests/e2e/modules/*.spec.ts
               │ (Navigation, Leads, etc.)   │
               └──────────────┬──────────────┘
                              │
               ┌──────────────┴──────────────┐
               │  Unit & Contract Tests      │  src/features/*/__tests__/
               │ (Vitest: Zod Schemas/Rules) │  apps/api/src/modules/*/__tests__/
               └─────────────────────────────┘
```

## 2. Pengujian Modular Frontend (`apps/web`)
- **Unit & Contract Testing (Vitest)**:
  - Berada di dalam folder fitur: `src/features/<feature>/__tests__/`.
  - Menguji schema DTO (Zod) untuk memastikan respon API yang salah format langsung terdeteksi.
  - Menguji pure domain rules tanpa overhead rendering browser.

## 3. Pengujian Modular Backend (`apps/api`)
- Struktur disiapkan per modul: `apps/api/src/modules/<feature>/__tests__/`.
- Menguji API route handler, payload validation, dan business logic backend.

## 4. Playwright E2E & Master Test Suite (`tests/e2e`)
- **Modular Specs (`tests/e2e/modules/`)**:
  - `navigation.spec.ts`: Menguji kurva sidebar, active state sliding concave tab, dan SPA routing.
  - `leads.spec.ts`: Menguji tab navigation (All/Pending review/Pending follow-up), modal dialog, dan status toggle.
  - `analytics.spec.ts`: Menguji KPI cards dan visual charts.
  - `wallets.spec.ts`: Menguji kartu saldo dan riwayat mutasi.
  - `settings.spec.ts`: Menguji preferensi dan informasi customer support.

- **Master Test Suite (`tests/e2e/master-journey.spec.ts`)**:
  - Menghubungkan seluruh modul dalam satu skenario end-to-end yang realistis:
    1. Mengakses Dashboard Overview dan memeriksa ringkasan analytics.
    2. Pindah ke modul Leads (`/leads`), memfilter tab "Pending review".
    3. Membuka detail modal salah satu lead ("Monster Energy").
    4. Menandai lead sebagai "Resolved", memastikan micro-toast muncul dan badge tab berkurang.
    5. Pindah ke modul Wallets (`/wallets`) dan memverifikasi saldo.
    6. Pindah ke Settings (`/settings`) dan memverifikasi konfigurasi Venturo.
    7. Melakukan reload halaman browser untuk memastikan URL SPA tetap terjaga dan tidak terjadi whitescreen.

## 5. Execution Commands
```bash
# Menjalankan unit tests
pnpm --filter web test:unit

# Menjalankan semua modular E2E tests
pnpm test:e2e

# Menjalankan Master Critical User Journey test
pnpm test:master

# Menjalankan semua pengujian (Unit + Master E2E)
pnpm test
```
