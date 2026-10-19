# NexLeads Architecture Map & Guidelines

## 1. Overview & Vision
NexLeads dibangun menggunakan pendekatan **feature-first modular** yang terinspirasi dari Feature-Sliced Design (FSD-lite adaptif). Tujuannya adalah memastikan setiap developer dan AI coding agent dapat dengan cepat menemukan, menguji, dan mengembangkan fitur tanpa overengineering.

## 2. Layering Architecture

```text
┌─────────────────────────────────────────────────────────┐
│               App Layer (src/app/)                      │
│   Routing, Page Layouts, Composition Root, Top Loader   │
└───────────────────────────┬─────────────────────────────┘
                            │ imports
                            ▼
┌─────────────────────────────────────────────────────────┐
│             Feature Slices (src/features/*)             │
│   leads | analytics | wallets | settings | support      │
│   api (contracts, mappers) ──▶ model (types, rules)     │
│   ui (feature components)  ──▶ tests (unit/contracts)   │
└───────────────────────────┬─────────────────────────────┘
                            │ imports
                            ▼
┌─────────────────────────────────────────────────────────┐
│              Shared Layer (src/shared/)                 │
│   ui primitives (buttons, badges) | api client | tokens │
└─────────────────────────────────────────────────────────┘
```

## 3. Data Flow Model
Setiap interaksi data eksternal mengikuti jalur berikut:
1. **Network / Mock**: Menerima data JSON mentah (`unknown`).
2. **DTO Contract Boundary (`api/*.contracts.ts`)**: Memvalidasi data runtime menggunakan Zod schema.
3. **Mapper (`api/*.mapper.ts`)**: Mengubah DTO menjadi Domain Model UI (apabila terdapat perbedaan bentuk).
4. **Domain Logic (`model/*.rules.ts`)**: Menjalankan fungsi murni (filtering, grouping, transformasi status).
5. **UI Presentation (`ui/*.tsx`)**: Merender state ke pengguna tanpa memegang detail transport.

## 4. Import Invariants
- `shared/` tidak boleh mengimpor dari `features/` atau `app/`.
- Komunikasi antar-fitur tidak boleh saling mengakses internal file (`features/A/ui/...`). Hanya melalui `app/` atau `index.ts`.
- Barrel export `index.ts` hanya bertindak sebagai public boundary fitur.
