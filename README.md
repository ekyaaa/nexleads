# NexLeads — AI-Assisted B2B Lead Discovery, Qualification & Outreach Engine

Platform cerdas berbasis kecerdasan buatan (*AI-assisted*) untuk tim sales B2B enterprise yang mengotomatisasi penemuan calon perusahaan (*company discovery*), analisis kesesuaian profil (*ICP scoring*), pemetaan pengambil keputusan (*decision maker identification*), kurasi draf pesan terpersonalisasi, hingga tindak lanjut percakapan di **Sales Inbox**.

---

## 🚀 Nilai Utama Produk

NexLeads **bukan sekadar alat pembuat daftar perusahaan** atau mesin *mass-blast* pesan generik:
1. **Semantic Web Discovery**: Menelusuri calon perusahaan yang relevan secara kontekstual berdasarkan kriteria ICP (*Ideal Customer Profile*).
2. **Fact vs. Hypothesis Separation**: Meneliti profil perusahaan dengan bukti terverifikasi (*evidence provenance*), memisahkan fakta publik dari hipotesis kebutuhan bisnis.
3. **Contact Prioritization**: Memetakan struktur jabatan pengambil keputusan (Plant Manager, Procurement, Engineering) dan merekomendasikan urutan kontak serta kanal komunikasi yang tepat (Email / WhatsApp).
4. **Human-in-the-Loop Gating**: Tidak ada pesan yang dikirim secara otonom tanpa persetujuan eksplisit tim sales; draf pesan dapat ditinjau, disunting, dan disetujui per kontak.
5. **Sales Inbox & Lifecycle**: Mengelola respon prospek, mengklasifikasikan *intent* percakapan, menjadwalkan *follow-up*, dan menerapkan proteksi *do-not-contact* (opt-out).

---

## 🗺️ Alur Bisnis Utama (Core Workflow)

```mermaid
flowchart LR
    A[1. Campaign & ICP Definition<br/>/campaign] --> B[2. Discovery Workers<br/>/leads & /worker]
    B --> C[3. Company Intelligence<br/>/companies/:id]
    C --> D[4. Outreach Studio & Gating<br/>/outreach]
    D --> E[5. Sales Inbox<br/>/inbox]
    E --> F[6. Executive Overview<br/>/sales]
```

1. **Campaign Builder & ICP Definition (`/campaign`)**:
   - Menentukan sasaran industri, wilayah, skala karyawan, dan bobot penilaian ICP (*Industry, Product Need, Size, Location, Buying Signals*).
   - Menghasilkan rekomendasi kriteria ICP otomatis dengan AI (*Suggest ICP*).
2. **Lead Explorer & Worker Monitoring (`/leads`, `/worker`)**:
   - Memantau aktivitas simulasi worker discovery, konsumsi token LLM, dan latensi.
   - Menyaring kandidat perusahaan berdasarkan fit score, status verifikasi, dan wilayah.
3. **Company Intelligence Dossier (`/companies/:id`)**:
   - Menampilkan skor fit ICP terperinci, tingkat keyakinan data (*data confidence*), dan kesiapan kontak (*contact readiness*).
   - Rincian *Evidence Provenance* yang dapat dibuka untuk melihat kutipan sumber asli.
   - Daftar kontak pengambil keputusan dengan status kelayakan kanal (*WA Eligible / Email*).
4. **Outreach Studio & Approval Gating (`/outreach`)**:
   - Tata letak 3 kolom: Kampanye Otomasi, Antrean Target Perusahaan per Kampanye, dan Panel Inspector Draf Pesan AI.
   - Simulasi pengiriman (*Simulate Send*), persetujuan bertahap (*Single & Batch Approval*), dan pratinjau format WhatsApp / Email.
5. **Sales Inbox & Percakapan Leads (`/inbox`)**:
   - Mengelola balasan masuk dari prospek per thread pesan.
   - Klasifikasi respon (*Interested, Awaiting Reply, Not Interested, Do Not Contact*).
6. **Executive Dashboard Overview (`/sales` atau `/`)**:
   - Metrik konversi corong penjualan (*Verification Rate, ICP Qualification, Outreach Readiness, Meeting Conversion*).
   - Sebaran geografis kawasan industri dan daftar tugas tindak lanjut (*Follow-Up Tasks*).

---

## 🧭 Rute Halaman (Clean Canonical Routes)

Aplikasi menggunakan arsitektur URL bersih tanpa prefix verbose:

| Endpoint | Halaman / Fitur | Deskripsi |
| :--- | :--- | :--- |
| **`/sales`** (atau **`/`**) | **Executive Dashboard** | Ringkasan metrik konversi eksekutif dan sebaran geografis pabrik. |
| **`/campaign`** | **Campaign Builder** | Form konfigurasi ICP, product brief, dan daftar draf kampanye. |
| **`/leads`** | **Lead Explorer** | Tabel kandidat perusahaan hasil discovery, filter, dan monitoring worker. |
| **`/worker`** | **Worker Detail** | Pemantauan tugas background worker, log event stream, dan konsumsi token. |
| **`/companies/:id`** | **Company Dossier** | Intelijen mendalam perusahaan, bukti riset, dan kontak pengambil keputusan. |
| **`/outreach`** | **Outreach Studio** | Antrean reachout, approval gating draf AI, dan mock pratinjau pesan. |
| **`/inbox`** | **Sales Inbox** | Manajemen thread obrolan WhatsApp, kualifikasi prospek, dan pengingat. |
| **`/settings`** | **Settings** | Konfigurasi preferensi akun dan integrasi sistem. |

---

## 🛠️ Tech Stack & Arsitektur Kode

- **Frontend Core**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) dengan Venturo Design System (`#009BAD`, slate/stone tokens, concave curved sidebar)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Validation**: [Zod v4](https://zod.dev/) untuk DTO contract boundary
- **Testing**:
  - Unit & Contract: [Vitest](https://vitest.dev/)
  - End-to-End: [Playwright](https://playwright.dev/)

### Struktur Folder (FSD-Lite)
```text
apps/web/src/
├── app/                  # Shell layout, router.ts, curved sidebar, providers
├── features/             # Feature slices independen
│   ├── campaign/         # Builder & ICP scoring rules
│   ├── companies/        # Company dossier, evidence, shortlist status
│   ├── discovery/        # Explorer, worker detail, execution modal
│   ├── leads/            # DTO contracts, mappers, domain rules
│   ├── outreach/         # Outreach studio, safety gating, AI message generator
│   ├── sales/            # Dashboard overview metrics & sales inbox
│   └── store/            # Demo store context, fixture seed data, persistence
└── shared/               # UI primitives (ActionButton, Modal, Badges, Header)
```

---

## 🏁 Memulai Proyek (Getting Started)

### Prasyarat
- [Node.js](https://nodejs.org/) (versi 18 ke atas disarankan)
- [pnpm](https://pnpm.io/) (versi 9+)

### Instalasi & Menjalankan Dev Server
```bash
# 1. Clone repository & masuk ke direktori
git clone <repository-url>
cd nexleads

# 2. Pasang dependensi
pnpm install

# 3. Jalankan development server
pnpm dev
```
Buka browser pada **[http://localhost:5173](http://localhost:5173)**.

---

## 🧪 Pengujian (Testing)

NexLeads dilengkapi dengan rangkaian uji unit dan end-to-end yang ketat:

```bash
# Menjalankan seluruh pengujian (Unit + Master Journey)
pnpm test

# Menjalankan unit tests (Vitest)
pnpm test:unit

# Menjalankan seluruh Playwright E2E modular tests
pnpm test:e2e

# Menjalankan Playwright Master User Journey (10-step full flow)
pnpm test:master

# Membangun produksi bundle (Production Build)
pnpm build
```

---

## 📚 Dokumentasi Terkait

Untuk pemahaman mendalam tentang konsep dan panduan pengembangan, silakan baca dokumen di direktori [`docs/`](file:///home/mashupsoat/Project/nexleads/docs/):
- **[Business Flow & Use Cases](file:///home/mashupsoat/Project/nexleads/docs/business-flow.md)**: Penjelasan lengkap strategi data, riset AI, urutan kontak, serta analisis use case & edge case.
- **[Architecture Map](file:///home/mashupsoat/Project/nexleads/docs/architecture.md)**: Aturan batas modul FSD-lite, aliran data DTO, dan dependency invariants.
- **[Testing Architecture](file:///home/mashupsoat/Project/nexleads/docs/testing-architecture.md)**: Standar pengujian Playwright E2E dan Vitest.
- **[Conventions & Rules](file:///home/mashupsoat/Project/nexleads/docs/conventions.md)**: Konvensi penamaan kode, token warna Venturo, dan tata kelola komponen.
