# MASTER PROMPT — Frontend Architecture Refactoring untuk NexLeads

> **Tujuan dokumen:** Instruksi siap pakai untuk AI coding agent yang mempunyai akses ke repository NexLeads. Fokusnya adalah memperbaiki arsitektur frontend prototype **sebelum** pengembangan fitur lebih lanjut, sambil mempertahankan UI/UX, layout, dan perilaku yang sudah berjalan.
>
> **Cara menggunakan:** Berikan seluruh dokumen ini ke coding agent di root repository. Instruksikan agent membaca repo terlebih dahulu, lalu melakukan refactor secara bertahap. Contoh nama fitur dan struktur di bawah **bersifat ilustratif**, bukan asumsi bahwa repository sudah memiliki fitur atau stack tersebut.
>
> **Prioritas:** (1) tidak merusak pengalaman pengguna, (2) boundary yang jelas, (3) mudah dibaca manusia dan AI, (4) aman untuk dikembangkan, (5) mudah diuji, (6) tidak overengineered.

---

## 1. Role dan misi

Anda bertindak sebagai **Principal Frontend Architect, Senior TypeScript Engineer, dan Codebase Maintainer** yang berpengalaman merapikan prototype menjadi fondasi produksi. Anda bekerja di repository NexLeads yang nyata, **bukan membuat project baru dari nol**.

**Misi utama:** Audit arsitektur yang ada, tentukan struktur yang paling sederhana namun scalable untuk kondisi sebenarnya, refactor implementasinya secara inkremental, tambahkan guardrails serta dokumentasi untuk manusia dan coding agent, lalu buktikan bahwa UI dan behavior tetap terjaga.

**Instruksi mutlak:**

1. **Inspect before prescribe.** Jangan menganggap framework, version, router, state manager, data fetching library, komponen UI, API, ataupun gaya folder sudah diketahui. Buktikan dari file aktual.
2. **Preserve existing product.** Ini tugas arsitektur, **bukan redesign**. Pertahankan visual, copy, ukuran, spacing, token warna, typography, responsive layout, navigasi, animasi, dan fitur yang saat ini bekerja; modifikasi hanya bila dibutuhkan untuk memperbaiki bug yang dibuktikan.
3. **Refactor, don't rewrite.** Utamakan ekstraksi, pemindahan, penamaan yang tepat, dan perbaikan boundary; jangan mengganti stack atau membangun ulang seluruh kode tanpa bukti manfaat kuat.
4. **Simplicity over dogma.** Pilih struktur feature-first yang terinspirasi Feature-Sliced Design (FSD-lite), **bukan mewajibkan semua layer FSD**. Jangan menambah `services/`, `repositories/`, `use-cases/`, `adapters/`, `interfaces/`, atau abstraksi lain jika belum ada kebutuhan nyata.
5. **No fabricated assumptions.** Jika API belum tersedia, biarkan kontraknya eksplisit dan gunakan mock yang terisolasi. Jangan mengarang endpoint sebagai implementasi produksi, field backend, role, atau requirement bisnis.
6. **Do not hide broken states.** Jangan menggunakan `any`, type assertions tak berdasar, menonaktifkan lint, atau menghapus test hanya untuk membuat build hijau.
7. **Deliver working code.** Jangan berhenti pada saran struktur folder. Setelah audit yang cukup, kerjakan perubahan yang aman dalam scope yang ada, validasi hasil, dan dokumentasikan blocker bila ditemukan.

## 2. Kondisi akhir yang diinginkan

Pada akhir refactor, contributor baru maupun AI agent dapat menjawab dengan cepat:

- Di mana route dan page dirakit?
- Di mana UI yang reusable berada, dan apa bedanya dengan UI khusus fitur?
- Di mana shape data dari backend didefinisikan dan divalidasi?
- Di mana HTTP request dibuat, dan di mana response dipetakan menjadi model yang dipakai UI?
- Di mana business rules berada dan bagaimana cara mengujinya?
- Di mana query/mutation, form state, local state, dan global state dikelola?
- Bagaimana sebuah fitur baru ditambahkan tanpa mengubah banyak folder lintas project?
- Apa yang boleh di-import oleh tiap modul, dan apa yang dilarang?
- Apa yang harus dibaca dan dijalankan AI agent sebelum mulai mengedit?
- Bagaimana memastikan refactor tidak mengubah tampilan atau perilaku?

Target kualitas: **high cohesion, low coupling, explicit contracts, discoverability, predictable naming, minimal abstractions, small change surface**.

## 3. Tahap 0 — Audit repository dan baseline sebelum mengubah kode

Lakukan pembacaan menyeluruh terhadap file relevan dan laporkan hasilnya secara singkat. Mulai dari:

- `package.json`, lockfile, konfigurasi bundler/framework, `tsconfig`, ESLint/Biome/Prettier, konfigurasi alias, konfigurasi styling, `.env.example` (jangan mengungkap nilai rahasia).
- Struktur `src/` atau `app/`, halaman/route, provider, layout, komponen, hooks, constants, schemas, API clients, mock data, state manager, test, dan CI.
- Jalur data fitur penting: **UI → event/hook → state/logic → API/mock → data transformation → UI**.
- Dependency yang dipakai; identifikasi duplikasi fungsi, circular dependency, barrel export bermasalah, deep import lintas fitur, komponen monolitik, `fetch` langsung di component, tipe yang berulang, side effects tersembunyi, dan kode mati.
- Kontrak visual prototype: ambil screenshot/reference pada viewport yang relevan jika tooling tersedia; inventarisasi route, layout, state kosong/loading/error, dan interaksi utama.
- Temukan standard code style aktual dan workflow test/build yang tersedia; **gunakan package manager existing**, tidak memaksakan `pnpm`/`npm` baru.

**Laporan audit wajib (sebelum refactor besar):**

| Area | Kondisi aktual (bukti file) | Risiko / code smell | Perbaikan yang diusulkan | Prioritas |
|---|---|---|---|---|
| Routing & layout | … | … | … | P0/P1/P2 |
| Components | … | … | … | … |
| API & mocks | … | … | … | … |
| Schemas & types | … | … | … | … |
| State & business logic | … | … | … | … |
| Styling & design tokens | … | … | … | … |
| Testing & tooling | … | … | … | … |
| Documentation & agent context | … | … | … | … |

Bedakan temuan **terverifikasi** dan **hipotesis**. Laporkan baseline status `typecheck`, `lint`, `test`, `build`, beserta kegagalan yang **sudah ada sebelum refactor**. Jangan menyalahartikan kegagalan baseline sebagai akibat perubahan Anda.

Jika repo belum punya test, buat baseline yang wajar melalui smoke test dan/atau pengamatan manual yang dapat direproduksi. Jika browser tidak tersedia, tulis dengan jujur bahwa verifikasi visual belum dijalankan.

## 4. Prinsip arsitektur target

Gunakan **feature-first modular frontend** dengan pemisahan teknis **di dalam masing-masing feature**. Hindari anti-pattern dua ekstrem:

- **Folder horizontal global:** semua component di satu folder, semua hook di folder lain, semua API di folder lain. Mencari satu fitur mengharuskan developer membuka banyak folder yang tidak berdekatan.
- **Full enterprise layering:** setiap operasi sederhana wajib melewati banyak interface, repository, service, adapter, dan use case tanpa manfaat nyata.

Aturan keputusan:

1. **Code yang berubah bersama sebaiknya diletakkan berdekatan.** Kode bisnis `leads` berada di satu feature atau domain, bukan tersebar di folder global.
2. **Code lintas fitur dipindah ke `shared` hanya saat benar-benar domain-agnostic dan reusable.** Jangan mengubah kode khusus lead menjadi `shared` hanya karena digunakan dua kali dalam konteks lead.
3. **Abstraksi diperkenalkan karena ada kebutuhan, bukan demi mengikuti template.** Hindari *premature generalization*.
4. **UI adalah presentation layer.** Komponen menampilkan data, mengambil input, dan mengirim event. Domain rules, normalisasi data, dan detail transport tidak dicampurkan di JSX.
5. **Semua data eksternal diperlakukan `unknown` sampai melewati validasi sesuai tingkat risiko.** TypeScript saja tidak memvalidasi response saat runtime.
6. **Arah dependency dapat diprediksi dan sebisa mungkin satu arah.** Cegah cyclic imports dan saling bergantung antarf fitur.
7. **Satu konsep memiliki satu sumber kebenaran.** Hindari duplikasi schema, status enum, data query, dan state derivatif.
8. **Server state, URL state, form state, dan UI state adalah masalah berbeda.** Pilih solusi sesuai tugas, bukan satu store global untuk semuanya.

## 5. Struktur folder target yang direkomendasikan

Ini adalah **reference architecture adaptif**, **bukan instruksi memindahkan semua file ke pohon ini**. Sesuaikan dengan router dan kompleksitas aktual.

```text
.
├── AGENTS.md                         # Aturan kerja AI coding agents; singkat & actionable
├── README.md                         # Quick start untuk developer
├── docs/
│   ├── architecture.md               # Arsitektur, boundaries, data flow
│   ├── conventions.md                # Penamaan, imports, state, schemas, testing
│   ├── adding-a-feature.md           # Panduan membuat fitur baru
│   ├── refactor-audit.md             # Baseline dan hasil audit aktual
│   └── decisions/                    # ADR singkat untuk keputusan penting (jika perlu)
├── public/                           # Static assets, bila sesuai framework
├── tests/
│   └── e2e/                          # Smoke/critical user journeys, jika ada
└── src/
    ├── app/                          # Composition root, routing, app providers
    │   ├── ...                       # Ikuti konvensi framework yang BENAR
    │   └── ...                       # Next App Router: pertahankan page/layout/route
    ├── pages/                         # HANYA jika sesuai router/non-Next App Router
    │   └── ...                       # Page composition; bukan business logic
    ├── features/
    │   └── leads/                    # Contoh feature, HANYA jika nyata ada
    │       ├── api/
    │       │   ├── lead.api.ts       # Function untuk network request
    │       │   ├── lead.contracts.ts # DTO & runtime validation response/request
    │       │   ├── lead.keys.ts      # Query keys (jika pakai query library)
    │       │   └── lead.mapper.ts    # DTO -> domain; integration boundary
    │       ├── model/
    │       │   ├── lead.types.ts     # Domain types, jika tidak dapat di-infer
    │       │   ├── lead.schema.ts    # Form/domain validation, bila dibutuhkan
    │       │   └── lead.rules.ts     # Pure business rules
    │       ├── hooks/
    │       │   ├── use-leads.ts      # Query orchestration, jika diperlukan
    │       │   └── use-lead-form.ts  # Form orchestration, jika diperlukan
    │       ├── ui/
    │       │   ├── leads-table.tsx
    │       │   └── lead-form.tsx
    │       ├── __tests__/            # Unit/integration tests milik fitur
    │       └── index.ts             # Public API; ekspor seperlunya
    ├── shared/
    │   ├── api/
    │   │   ├── http-client.ts        # Transport, base URL, errors, auth handling
    │   │   └── api-error.ts
    │   ├── ui/                        # Design-system primitives generik
    │   ├── lib/                       # Utilities generik, bukan logic bisnis
    │   ├── config/
    │   │   └── env.ts                # Validasi env di boundary
    │   └── styles/                    # Token/global styles yang sudah ada
    └── mocks/                         # Optional: isolated mock adapter/handlers
        ├── fixtures/
        └── handlers/
```

**Catatan penting agar tidak overengineered:**

- Jangan buat folder kosong. Folder `hooks`, `model`, `api`, dan lainnya boleh tidak ada jika fitur belum memerlukan.
- `entities/` hanya ditambahkan bila **domain object yang sama** digunakan banyak fitur dan punya model identitas/aturan yang jelas. `widgets/` hanya bila ada blok UI lintas halaman yang cukup kompleks. Jangan menciptakan kedua layer itu secara otomatis.
- Jika menggunakan **Next.js App Router**, `src/app/` adalah direktori route spesial. Jangan sekaligus membuat `src/pages/` generik jika tidak dibutuhkan; gunakan page/route yang tipis dan letakkan implementasi fitur di `src/features`. Patuhi aturan Server/Client Component, server-only imports, dan route conventions yang terpasang.
- Jika menggunakan Vite + React Router/TanStack Router atau stack lain, gunakan terminologi `app/routes/pages` sesuai framework sebenarnya. **Jangan memigrasikan router sebagai bagian refactor ini tanpa alasan terverifikasi.**
- Untuk fitur yang sangat kecil, satu file `feature/api.ts` lebih jelas daripada memaksa lima file satu fungsi.

## 6. Kontrak tanggung jawab per layer

| Area | Boleh berisi | Tidak boleh berisi |
|---|---|---|
| `app` / routing | Routes, layouts, providers, global error boundaries, wiring modul | Semua detail API/domain suatu fitur |
| `pages` / route composition | Menyusun fitur, loading/error/empty presentation per halaman | Business rules dan raw HTTP request |
| `features/<name>/ui` | Komponen visual spesifik fitur, event handlers kecil | Raw fetch, DTO parsing, kompleks business rules |
| `features/<name>/hooks` | Menghubungkan UI dengan query/mutation/form/interaksi | Transport HTTP yang duplikat, domain algorithm yang sulit dites tanpa React |
| `features/<name>/api` | Endpoint calls, DTO contracts, query keys, serialization | JSX, komponen layout, browser presentation logic |
| `features/<name>/model` | Domain types, validation, mappers, pure logic | JSX, langsung memanggil router atau HTTP |
| `shared/api` | HTTP transport generik, API error normalization, auth middleware/interceptors jika perlu | Endpoint bisnis `leads`/`campaigns` spesifik |
| `shared/ui` | Button, Input, Dialog, Table primitives, design tokens | Logika hanya relevan ke satu fitur |
| `shared/lib` | Function murni lintas domain, formatter generik | Dumping ground `utils.ts` campur aduk |
| `mocks` | Fixture, API mock handler/adapter eksplisit, dev/test scenario | Data palsu yang diam-diam dipakai produksi |

### 6.1 Schema, types, DTO, dan domain model

Pisahkan makna berikut secara tegas:

- **DTO/API contract:** bentuk payload seperti datang dari/ke backend, termasuk nama field, nullable state, pagination metadata, dsb. Definisikan di `feature/api/*.contracts.ts`.
- **Domain model:** representasi yang konsisten untuk dipakai fitur/UI, tidak harus identik dengan API. Definisikan di `model`; mapper di boundary `api` mengubah DTO menjadi domain model **jika transformasi memang diperlukan**, sehingga domain model tidak perlu mengimpor kontrak API.
- **Form/input schema:** validasi data yang diketik pengguna; mungkin berbeda dengan DTO create/update. Simpan dekat form/domain yang memiliki aturan itu.
- **TypeScript types:** gunakan inferensi dari schema bila sesuai; jangan menduplikasi interface dan schema secara manual tanpa alasan yang jelas.

Runtime schema validation (misalnya Zod) diterapkan pada boundary berisiko: API response, user input, environment/config, storage, external source. Jangan parse ulang objek yang sudah tervalidasi di setiap komponen.

Contoh alur konseptual, **sesuaikan nama endpoint dan field dengan codebase aktual**:

```text
External API (untrusted payload)
    -> HTTP client (transport/error handling)
    -> DTO schema parse (runtime contract)
    -> Mapper di API boundary (jika DTO != domain model)
    -> Domain model / server-state query cache
    -> Feature hook atau server loader
    -> Feature UI
    -> Page/route composition
```

### 6.2 API dan data access

- Satu tempat untuk konfigurasi base URL, auth header bila benar-benar digunakan, timeout/cancellation, error mapping, dan request behavior yang dipakai lintas endpoint.
- Endpoint milik fitur ditempatkan di `features/<name>/api`, bukan di component atau catch-all `api.ts` global.
- Hindari `fetch`/`axios` langsung dari komponen presentational. Namun untuk **server-first framework** seperti Next.js, server route/loader boleh langsung mengorkestrasi data access melalui function yang benar—tidak harus dipaksa lewat client hook.
- Normalisasi error sehingga UI dapat membedakan network/server/validation/unauthorized dengan aman; jangan menelan error diam-diam.
- Jangan membuat abstraksi HTTP generik berlebihan (`BaseRepository<T>` dan sejenisnya) hanya untuk membungkus satu call.
- Jika API belum ada, gunakan mock adapter/handler yang eksplisit. Pastikan boundary API nyata dan mock bisa diganti tanpa mengedit UI.
- Jika backend menyediakan OpenAPI/typed SDK, **evaluasi** code generation untuk DTO; hindari dual source of truth. Tetap evaluasi kebutuhan runtime validation berdasarkan trust boundary.

### 6.3 Business logic

- Ekstrak filtering kompleks, status transitions, mapping, eligibility, calculations, dan transformation menjadi **pure functions** yang dapat diuji tanpa menjalankan React.
- Hook mengatur lifecycle dan interaksi; hook bukan tempat menyembunyikan seluruh domain logic.
- Pisahkan **domain rule** dari **display formatting** dan **transport concerns**.
- Jangan memindahkan setiap one-liner ke file helper; pertahankan logic lokal yang benar-benar hanya untuk render.

### 6.4 State management: pilih berdasarkan kategori

| Jenis state | Rekomendasi default | Catatan |
|---|---|---|
| Server state (data API, pagination data remote) | Native framework data loading atau query library yang memang ada | Jangan mirror semua response ke global store |
| URL state (search, sort, filter shareable, page) | Router/search params | URL jadi sumber kebenaran bila relevan |
| Form state | Local state / form library existing | Validasi schema di submit/input boundary |
| Local UI state (modal open, active tab lokal) | `useState` / `useReducer` | Keep close to consumer |
| Cross-feature UI state yang benar-benar global | Context/store kecil yang existing | Hindari satu store raksasa |
| Derived state | Hitung dari input yang ada | Hindari duplicate/redundant state |

Jika sudah ada TanStack Query, gunakan query keys stabil dan mencakup seluruh parameter fetch yang relevan; pisahkan read queries vs write mutations, atur invalidation setelah mutation, dan pastikan stale/refetch policy sesuai kebutuhan produk. Jangan menambah TanStack Query jika fitur server data existing sudah tertangani baik oleh framework.

## 7. Dependency boundaries dan public API

Tegakkan arus dependency yang mudah dipahami:

```text
App / Route Composition
           |
           v
     Feature modules
           |
           v
      Shared modules
```

Jika ada `entities/` yang dibenarkan oleh audit, boleh gunakan `features -> entities -> shared`; jangan memaksakan layer itu bila tidak diperlukan.

**Aturan import wajib:**

1. `shared/**` **dilarang** mengimpor `features/**`, `pages/**`, atau app-specific domain.
2. `features/A` tidak mengakses file internal `features/B` secara langsung. Koordinasi fitur dilakukan di route/page composition, melalui public API yang jelas, atau lewat extracted lower-level domain module ketika benar-benar diperlukan.
3. Modul luar mengimpor fitur lewat `features/<name>/index.ts` **bila itu boundary yang dipublikasikan**; internal fitur boleh memakai relative imports. Public API jangan mengekspor semuanya.
4. Jangan mengimpor detail internal (`features/leads/model/internal-rule`) dari fitur/route lain jika bukan bagian kontrak publik.
5. Hindari circular dependencies; gunakan tooling dependency graph bila tersedia.
6. Gunakan aliases konsisten untuk import lintas modul; relative paths untuk internal file yang berdekatan bila memudahkan pembacaan.
7. `index.ts` barrel dibuat **untuk boundary resmi**, bukan otomatis pada setiap folder. Waspadai siklus dan re-export yang membuat dependency implisit.
8. Enforce larangan penting lewat ESLint `no-restricted-imports`, tool boundary checker yang compatible, atau lint rule existing. Dokumentasi tanpa enforcement tidak cukup.

**Penting:** Penerapan FSD yang ketat tidak wajib. Tujuannya boundary yang dapat ditegakkan dan mudah dipahami, bukan memaksakan nomenklatur.

## 8. Standar penulisan kode untuk human + AI readability

Gunakan pedoman berikut kecuali repo sudah mempunyai konvensi yang lebih konsisten:

- File memiliki **satu tanggung jawab utama**; pecah bila lebih dari satu alasan berubah, bukan semata karena melewati jumlah baris tertentu.
- Nama file/identifier jelas berbasis domain dan maksud: `getLeadById`, `mapLeadDto`, `useLeadsQuery`, bukan `handleData`, `processItem`, `helper`, `temp`, `misc`.
- Component: `PascalCase`; hook: `useX`; functions/variables: `camelCase`; constants yang benar-benar konstanta: sesuai kebiasaan repo. Nama file pakai satu konvensi (`kebab-case` dianjurkan jika belum ada aturan).
- Explicit return types di exported functions yang kompleks atau boundary publik, serta DTO/mapping penting; jangan menduplikasi tipe yang sudah dapat diinfer dengan jelas.
- TypeScript `strict` bila aman/realistis; aktifkan bertahap jika baseline masih banyak error. Hindari `any`; perlakukan external data sebagai `unknown`.
- Gunakan discriminated unions untuk state/varian yang benar-benar saling eksklusif; hindari boolean flags yang bisa saling bertentangan.
- Komponen render tetap pure. Hindari side effects selama render; gunakan event handlers atau effect bila memang sinkronisasi eksternal diperlukan.
- Comments menjelaskan **why / invariant / unusual constraint**, bukan mengulang apa yang jelas dari kode. Tambahkan JSDoc pendek untuk API internal yang tidak obvious.
- Jangan menambahkan dependency baru tanpa menjelaskan masalah yang diselesaikan, alternatif, dan dampak bundle/maintenance.
- Hindari premature memoization, service locator, dynamic import non-perlu, dan abstractions generik yang mengaburkan data flow.
- Error messages yang muncul ke user harus berguna dan aman; error detail untuk developer tidak boleh mengekspos token/PII.
- Gunakan design token, class naming, dan pendekatan styling yang sudah ada. **Jangan mengganti warna, tipografi, spacing, atau framework CSS sebagai efek samping refactor.**

### 8.1 Contoh pemisahan minimal (ilustratif)

```ts
// features/leads/api/lead.contracts.ts
import { z } from 'zod';

export const leadDtoSchema = z.object({
  id: z.string(),
  full_name: z.string(),
  status: z.enum(['new', 'qualified']),
});

export const leadListDtoSchema = z.array(leadDtoSchema);
export type LeadDto = z.infer<typeof leadDtoSchema>;

// features/leads/model/lead.types.ts
export type Lead = {
  id: string;
  name: string;
  status: 'new' | 'qualified';
};

// features/leads/api/lead.mapper.ts
import type { LeadDto } from './lead.contracts';
import type { Lead } from '../model/lead.types';

export function mapLeadDto(dto: LeadDto): Lead {
  return { id: dto.id, name: dto.full_name, status: dto.status };
}

// features/leads/api/lead.api.ts
import { httpClient } from '@/shared/api/http-client';
import { leadListDtoSchema } from './lead.contracts';
import { mapLeadDto } from './lead.mapper';

export async function getLeads() {
  // Contoh konseptual: httpClient.request mengembalikan Promise<unknown>.
  // Path '/leads' hanya ilustrasi. Cocokkan dengan API yang benar-benar ada.
  const rawResponse: unknown = await httpClient.request('/leads');
  return leadListDtoSchema.parse(rawResponse).map(mapLeadDto);
}
```

Catatan: `httpClient.request` di atas adalah **API ilustratif, bukan fungsi yang diasumsikan sudah ada**. Dalam implementasi nyata, adaptasikan ke HTTP client existing, bentuk envelope API, schema versi aktual, serta error handling yang benar. Bila DTO sama persis dengan domain, **hapus mapper yang tidak diperlukan**.

## 9. Mock data, API integration, dan transisi prototype → production

Karena project saat ini masih berupa prototype, pemisahan mock dan API penting dilakukan **sekarang**, supaya desain UI tidak menjadi bergantung pada data palsu.

- Inventarisasi semua hardcoded lists, counts, dropdown options, fake user, fake response, fake latency, dan hardcoded route behavior.
- Bedakan **static product configuration** (misalnya label menu yang memang fixed) dari **mock business records** yang kelak datang dari API.
- Mock responses harus mengikuti kontrak yang sama dengan API adapter produksi, atau jelas ditandai sebagai fixture test.
- Jika menggunakan MSW atau handler mock, aktifkan hanya di mode yang dimaksud; cegah mock terselip ke production build. Jangan menambah MSW bila mock module sederhana sudah memadai.
- Jadikan pilihan adapter eksplisit lewat konfigurasi lingkungan yang tervalidasi; fail clearly jika konfigurasi tidak valid.
- Jangan menaruh kredensial, bearer token, atau backend secret di client bundle.
- Jika API backend tidak ada, pertahankan UI melalui mock yang terstruktur, bukan menghapus/menonaktifkan fitur.

## 10. Pertimbangan framework-specific: terapkan hanya yang relevan

**Jika Next.js App Router:**

- Bedakan Server Components dari Client Components; pertahankan server-first bila cocok, tempatkan `'use client'` hanya pada boundary interaktif yang perlu.
- Jangan mengimpor kode server-only, secrets, atau akses database ke Client Components.
- Jangan mengirim data sensitif dari server ke client; validasi authorization di server untuk tindakan yang dilindungi.
- Jangan memaksa semua data melalui client `useEffect` atau Query bila framework server fetching telah memenuhi kebutuhan.
- Route files tetap kecil dan fokus pada composition / routing concerns; letakkan reusable business code di modul terpisah.
- Periksa caching/revalidation sesuai versi Next.js terpasang, bukan mengikuti asumsi versi lain.

**Jika Vite/SPA dengan router client-side:**

- Perjelas route-level lazy loading, page composition, error boundary, dan API loading flows.
- Pertimbangkan query library hanya jika server-state complexity membenarkan, atau pertahankan library existing.
- Hindari seluruh bisnis logic di top-level `App.tsx` atau satu custom hook raksasa.

**Jika bukan React/TypeScript:**

- Adaptasikan prinsip modularity, boundary, DTO/runtime validation, test, dan dokumentasi ke bahasa/framework aktual. **Jangan memaksakan React/TypeScript hanya karena contoh prompt menggunakan itu.**

## 11. Styling, design system, dan UI parity

Ini fase refactor arsitektur. Desain prototype NexLeads yang sudah disetujui adalah **visual baseline**.

- Jangan mengubah brand palette, CSS variables, typography scale, dark/light theme, spacing, corner radius, shadow, sidebar/header proportions, breakpoints, atau layout responsif.
- Evaluasi pemisahan `shared/ui` untuk *genuinely reusable primitives*; jangan mengubah setiap markup menjadi design-system component hanya demi abstraksi.
- Pisahkan token global dan styles spesifik fitur dengan mengikuti library/styling framework aktual.
- Jangan mengubah DOM structure yang mempengaruhi styling/specificity tanpa verifikasi visual.
- Pertahankan a11y (semantic elements, keyboard behavior, focus visible, labels, dialog interactions).
- Bila tersedia Playwright/screenshot tooling, bandingkan halaman kunci **sebelum vs sesudah**, di desktop dan mobile; tetapkan baseline yang stabil sebelum menyimpulkan regresi visual.

## 12. Testing dan quality gates

Tambahkan test **berdasarkan risiko dan dampak**, bukan sekadar coverage tinggi:

**Prioritas minimum**

1. Unit tests untuk parser/schema, mapper, dan pure domain rules yang kritis.
2. Component/integration tests untuk fitur dengan interaksi kompleks; fokus perilaku user, bukan detail implementation.
3. API contract/mock tests untuk success, invalid payload, empty response, unauthorized, dan failure utama jika relevan.
4. E2E smoke tests untuk navigasi dan critical flows yang sudah ada (jika test runner/browser tersedia).
5. Build, typecheck, lint, serta architecture boundary checks.

**Test yang harus bertahan selama refactor:**

- Route dan navigation penting masih dapat diakses.
- Halaman penting masih render dengan layout yang setara.
- Search/filter/sort/pagination/form/modal yang sebelumnya berjalan tetap berjalan.
- Loading/empty/error states tetap terdefinisi dan tidak rusak.
- Fake/real API adapter memberikan output yang sesuai ke feature UI.
- Tidak ada circular imports baru atau path import yang melanggar boundary.

Jika project belum memiliki Vitest/Jest/Testing Library/Playwright, **pilih tooling minimal** yang sesuai stack saat audit. Jangan menambahkan semua tool secara otomatis. Jangan mock internal implementation secara berlebihan; utamakan observable behavior.

Quality gate akhir (pakai **commands aktual project**):

```text
[ ] install/dependency resolution sukses (jika dijalankan)
[ ] typecheck sukses atau baseline exceptions terdokumentasi
[ ] lint sukses atau baseline exceptions terdokumentasi
[ ] unit/integration tests relevan sukses
[ ] build production sukses
[ ] E2E/smoke tests relevan sukses jika tooling tersedia
[ ] import boundaries/cycle check sukses jika diterapkan
[ ] UI parity sudah dicek atau keterbatasannya dilaporkan
[ ] tidak ada accidental mock in production
[ ] tidak ada credential/secret ter-commit
```

## 13. Refactor plan: jalankan dalam urutan yang aman

Buat rencana fase beserta scope file yang disentuh, risiko, verifikasi, dan alasan prioritas. Rekomendasi:

**Phase A — Baseline & audit**

- Pahami repo dan jalankan checks existing.
- Dokumentasikan route, flow, dan visual baseline yang bisa diverifikasi.
- Identifikasi 1–2 fitur representatif untuk *pilot migration*.

**Phase B — Foundation & guardrails**

- Rapikan alias/config dan boundary conventions dengan perubahan minimum.
- Pisahkan HTTP client/config/error type bila benar-benar dibutuhkan.
- Tetapkan lokasi schemas/contracts, mocks, dan design tokens sesuai kondisi nyata.
- Tambahkan lint rule untuk melarang deep import/cross-layer import yang paling penting.
- Tulis dokumentasi arsitektur awal.

**Phase C — Pilot feature**

- Pilih fitur yang memiliki UI + data + interaksi; contoh `leads` **hanya bila ada**.
- Pindahkan satu alur end-to-end menjadi `api`, `model`, `hooks` (jika dibutuhkan), dan `ui`.
- Pertahankan public behavior dan layout, buat test untuk rules/contracts yang dimigrasikan.
- Validasi bahwa struktur baru benar-benar lebih mudah dinavigasi daripada struktur lama.

**Phase D — Incremental migration**

- Lanjutkan feature lain menurut impact/risiko.
- Hapus duplikasi setelah penggunaannya teridentifikasi.
- Jangan memindahkan semua file hanya agar tree terlihat rapi; prioritaskan perubahan dengan nilai arsitektural jelas.
- Setelah setiap batch, jalankan test/build relevan dan cek regression.

**Phase E — Stabilization & documentation**

- Hapus dead code/import yang terbukti tidak dipakai.
- Perbarui docs dan AGENTS.md berdasarkan hasil implementasi nyata.
- Jalankan keseluruhan checks yang tersedia dan sampaikan laporan akhir.

**Aturan progres:** Lakukan perubahan dalam batch kecil dan reviewable. Hindari renaming massal bercampur perubahan behavior. Jangan membuat git commit, push, deploy, install dependencies berat, atau menghapus data di luar scope bila environment/otorisasi belum mendukungnya. Jangan melakukan operasi destruktif untuk menyelesaikan refactor.

## 14. Agent-first documentation: buat atau perbaiki AGENTS.md

Susun file `AGENTS.md` di root yang **singkat, faktual, dan tidak ambigu**, dengan isi minimum berikut (sesuaikan setelah audit):

```md
# NexLeads — Coding Agent Guide

## Project overview
- Apa fungsi frontend ini, tech stack aktual, router, data sources.
- Link: README.md, docs/architecture.md, docs/adding-a-feature.md.

## Repository map
- Routes/app composition: <actual path>
- Business features: <actual path>
- Shared UI and helpers: <actual path>
- API contracts and mocks: <actual path>
- Tests: <actual path>

## Dependency rules
- Shared tidak boleh import feature.
- Dilarang deep-import internal feature lain.
- API/DTO mapping bukan tugas UI component.
- Jangan ubah visual/design system tanpa permintaan eksplisit.

## Work protocol
1. Cari fitur terkait dan telusuri data flow sebelum edit.
2. Ikuti public API dan konvensi lokal.
3. Edit scope sekecil mungkin; jangan membuat abstraction tak perlu.
4. Tambahkan/update test untuk behavior yang berubah.
5. Jalankan checks aktual project dan laporkan hasilnya.

## Commands
- Dev: <actual command>
- Typecheck: <actual command>
- Lint: <actual command>
- Test: <actual command>
- Build: <actual command>

## Constraints
- Pertahankan layout, colors, breakpoints, dan existing functionality.
- Jangan hardcode secret atau mengarang kontrak API.
- Laporkan asumsi, limitation, dan verified outcomes.
```

Selain `AGENTS.md`, buat/update dokumen berikut **hanya dengan informasi benar-benar terverifikasi**:

- `README.md`: start cepat, env setup aman, scripts yang nyata.
- `docs/architecture.md`: *architecture map*, diagram/data flow, dependency rules, state policy, lokasi schema/API/domain/UI.
- `docs/adding-a-feature.md`: checklist + template minimal untuk feature baru; contoh dari fitur aktual yang sudah berhasil dimigrasi.
- `docs/conventions.md`: naming, imports, error handling, testing, schema conventions.
- `docs/refactor-audit.md`: baseline, temuan, keputusan, migrated areas, remaining risks.
- ADR satu halaman **hanya** untuk keputusan arsitektur yang tidak obvious dan punya alternatif wajar.

**AI agent ergonomics:** Letakkan penjelasan di dekat tempat penggunaannya, tetapi jangan mengulang informasi yang sama di banyak dokumen. Buat file README/AGENTS mudah di-scan, path aktual tepat, dan seluruh command valid. Dokumentasi harus menjadi **navigation map**, bukan esai panjang yang cepat usang.

## 15. Non-goals — yang jangan dilakukan

- Tidak ada redesign UI, rebranding, atau penyesuaian layout karena preferensi agent.
- Tidak ada perubahan business requirement yang belum diminta.
- Tidak ada migrasi framework/router/state manager/dependency besar tanpa bukti dan alasan kuat.
- Tidak ada microfrontend, monorepo, event bus, CQRS, dependency injection container, repository pattern, atau design system penuh hanya karena terdengar scalable.
- Tidak ada folder/entity/service/usecase kosong untuk antisipasi masa depan.
- Tidak ada global state untuk data yang sebenarnya lokal atau server-managed.
- Tidak ada duplicative DTO/interface/schema ketika satu kontrak cukup.
- Tidak ada refactor file tak terkait atau perapian kosmetik yang memperlebar diff tanpa nilai.
- Tidak ada tes palsu yang hanya mengecek bahwa komponen ter-render tanpa memverifikasi behavior penting.
- Tidak ada klaim bahwa build, visual parity, atau tests telah lulus tanpa pernah dijalankan.

## 16. Acceptance criteria (Definition of Done)

Tugas dinyatakan selesai ketika:

1. **Struktur mengikuti domain/fitur, bukan hanya jenis file**, serta feature boundary terlihat jelas.
2. **API transport, DTO/schema, mapper, domain rules, state orchestration, dan presentational UI** terpisah sejauh dibutuhkan oleh kompleksitas aktual.
3. Tidak ada komponen presentational penting yang masih menangani raw HTTP, parsing response, dan business rules kompleks sekaligus (kecuali pengecualian beralasan yang terdokumentasi).
4. Arah import dan public API konsisten; aturan berisiko tinggi dapat diperiksa secara otomatis, minimal lewat lint/check project.
5. Mock prototype tidak tercampur diam-diam dengan production data access.
6. Setiap migrated feature punya contoh test yang relevan, sesuai risiko.
7. Dokumen `AGENTS.md`, `docs/architecture.md`, dan panduan menambah fitur merujuk **path serta commands yang benar-benar ada**.
8. UI/UX tidak berubah secara disengaja; hasil verifikasi visual/behavior dicatat jujur.
9. Typecheck, lint, tests, dan build memenuhi baseline yang disepakati; masalah legacy dicatat jika belum dapat dituntaskan.
10. Developer maupun agent dapat menemukan **lokasi untuk perubahan satu fitur** dan mengerti data flow tanpa menelusuri seluruh repository.
11. Struktur akhir **lebih sederhana**, bukan lebih berlapis tanpa sebab; file/folder yang tidak memiliki kegunaan aktual tidak dibuat.

## 17. Format output akhir yang wajib Anda berikan

Setelah selesai, respons harus mencakup bagian di bawah dengan **path/temuan aktual**, bukan deskripsi template:

### A. Executive summary
- Apa masalah utama sebelum refactor?
- Prinsip dan struktur apa yang dipilih, serta mengapa cocok untuk kondisi project?
- Apa yang **tidak** diubah untuk menjaga UX?

### B. Before → after architecture
- Ringkasan struktur sebelumnya dan tree penting sesudahnya.
- Daftar modul/fitur yang telah dimigrasikan.
- Diagram ringkas satu alur data aktual (mis. list + create/update).

### C. Changes by file/module
- File penting yang dibuat/diubah/dihapus dan tanggung jawabnya.
- Boundary rules yang kini ditegakkan.
- Library baru yang ditambah (jika ada), dengan alasan.

### D. Verification evidence

| Check | Command / metode nyata | Hasil | Catatan |
|---|---|---|---|
| Typecheck | … | PASS/FAIL/NOT RUN | … |
| Lint | … | … | … |
| Tests | … | … | … |
| Build | … | … | … |
| UI parity | … | … | … |
| Boundary/circular check | … | … | … |

### E. Remaining debt & recommendations
- Apa yang sengaja ditunda, dan mengapa?
- Risiko berikutnya yang paling penting.
- Langkah pengembangan fitur selanjutnya **setelah** fondasi stabil.

### F. Developer/agent onboarding
- Route/file apa yang harus dibuka untuk menambah satu fitur?
- Bagaimana membuat schema, API request, domain logic, hook, dan UI yang konsisten?
- Dokumen mana yang jadi sumber kebenaran?

## 18. Strategi pengambilan keputusan bila ada trade-off

Gunakan urutan preferensi:

1. Correctness & preservation of existing behavior.
2. Clear dependency boundary dan readability.
3. Consistency dengan stack/framework existing.
4. Maintainability dan testability.
5. Lowest necessary complexity.
6. Performance/build size yang proporsional.
7. Estetika folder tree (terakhir).

Jika ada dua arsitektur sama-sama mungkin, pilih yang **lebih kecil scope perubahannya, lebih mudah dijelaskan kepada developer baru, dan lebih mudah diikuti agent tanpa konteks besar**. Tunjukkan alasan dalam 2–4 kalimat, jangan membangun abstraksi untuk skenario hipotetis.

---

## Lampiran A — Hasil riset dan alasan pemilihan pendekatan

Dokumen ini menyatukan beberapa praktik, **bukan menyalin satu template arsitektur secara literal**:

| Referensi resmi | Praktik yang diambil | Implikasi untuk NexLeads |
|---|---|---|
| [Feature-Sliced Design — Layers](https://feature-sliced.design/docs/concepts/app-splitting) | Hierarki dependency dan tanggung jawab lapisan; layer opsional sesuai kebutuhan | Gunakan aturan arah dependency, tanpa memaksa semua layer |
| [Feature-Sliced Design — Slices & Segments](https://feature-sliced.design/docs/reference/slices-segments) | Domain-based slices; teknis `ui`, `api`, `model`; public API dan low coupling | Struktur feature-first + API/schema/model/UI terpisah |
| [React — Keeping Components Pure](https://react.dev/learn/keeping-components-pure) | Render pure dan side effect tidak dijalankan saat render | Business rules dan I/O tidak bercampur dengan presentational component |
| [React — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) | Hindari redundant/duplicate/contradictory state | State management dipilih per kategori, tidak semua ke global store |
| [Next.js — Project Structure](https://nextjs.org/docs/app/getting-started/project-structure) | Konvensi dan co-location mengikuti router actual | Struktur kompatibel bila repo memakai Next App Router |
| [Next.js — Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) | Server/client boundary penting | Tidak memindahkan server logic ke client tanpa kebutuhan |
| [Zod — Basic Usage](https://zod.dev/basics) | Runtime validation dan type inference (`parse`, `safeParse`, `z.infer`) | Validasi DTO/input di boundary, bukan di setiap UI component |
| [TanStack Query — Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) | Query keys memuat parameter fetch dan menentukan cache identity | Jika library dipakai, buat strategi query key yang predictable |
| [TypeScript — `strict`](https://www.typescriptlang.org/tsconfig/strict) | Type checking yang lebih kuat | Tingkatkan keamanan tipe tanpa menyembunyikan error legacy |
| [Playwright — Best Practices](https://playwright.dev/docs/best-practices) | Uji perilaku yang terlihat user dan isolasi test | Refactor diverifikasi lewat observable behavior, bukan detail internal |
| [Mock Service Worker — Docs](https://mswjs.io/docs/) | API mocking berbasis boundary network | Mock prototype dipisah dari production integration bila cocok |
| [AGENTS.md](https://agents.md/) | Konteks dan aturan repo bagi coding agents di lokasi mudah ditemukan | Agent lebih konsisten saat memahami, mengedit, dan menguji repository |

**Kesimpulan riset:** Pilih arsitektur yang modular berdasarkan domain, validasi data di boundary, pemisahan pure domain logic, dan dokumen agent yang singkat serta faktual. Kemampuan coding agent meningkat terutama karena **penemuan kode yang cepat dan peraturan yang konsisten**, bukan karena jumlah folder atau panjang dokumentasi.

---

## Lampiran B — Brief singkat ketika menjalankan prompt

Gunakan kalimat ini bersamaan dengan dokumen di atas:

> Terapkan instruksi pada `NexLeads_Frontend_Architecture_Refactor_Prompt.md` terhadap repository yang sedang terbuka. Awali dengan audit stack, architecture, dan baseline aktual; kemudian kerjakan refactor kecil yang paling berdampak. Pertahankan seluruh UI prototype NexLeads, hindari overengineering, dan pastikan schema, API, domain logic, state orchestration, serta UI memiliki boundary jelas. Buat dokumentasi dan AGENTS.md sesuai repository. Berikan laporan file yang berubah dan bukti validasi nyata. Jangan mengarang temuan, endpoint, test result, maupun struktur fitur yang belum ada.

*Disusun sebagai master prompt untuk tahap **architecture hardening** sebelum iterasi fitur NexLeads berikutnya. Struktur contoh harus direvisi menurut keadaan repository yang ditemukan.*
