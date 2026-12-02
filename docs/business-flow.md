# NexLeads: Alur Bisnis dan Penggunaan

## 1. Tentang NexLeads

NexLeads adalah platform B2B lead discovery dan outreach yang membantu tim sales menemukan perusahaan calon pelanggan, mengenali kontak pengambil keputusan yang relevan, menyiapkan draf pesan personal dengan bantuan AI, serta mengelola percakapan dalam satu inbox. Tim sales cukup mendaftarkan produk, menentukan target pelanggan, dan mengatur jadwal kapan saja pesan boleh dikirimkan di menu Pengaturan. Pengiriman dapat dijalankan dalam mode persetujuan manual (diperiksa satu per satu) atau mode full otomatis yang langsung berjalan tanpa verifikasi manusia setelah pengguna menekan tombol **Jalankan Otomasi** dan mengikuti jadwal aktif di Pengaturan, melalui microservice WhatsApp serta email milik Venturo sehingga seluruh pesan keluar dan balasan prospek tetap masuk ke kanal resmi Venturo dan tersinkronisasi kembali ke Sales Inbox NexLeads.

---

## 2. Alur Penggunaan

Diagram berikut menggambarkan alur lengkap mulai dari pengaturan jadwal kirim, pembuatan produk dan campaign, pilihan mode manual atau mode full otomatis (dengan menekan tombol **Jalankan Otomasi**), pengiriman melalui microservice Venturo, hingga balasan prospek yang masuk ke WhatsApp atau email Venturo dan Sales Inbox.

```mermaid
sequenceDiagram
    autonumber
    actor Sales as Tim Sales (User)
    participant App as NexLeads (App & AI)
    participant Micro as Microservice WA/Email Venturo
    participant Prospect as Prospek (Calon Pelanggan)

    Note over Sales,App: 1. Pengaturan Jadwal, Produk, & Target
    Sales->>App: Atur jadwal boleh kirim di Pengaturan (hari aktif, jam kirim, zona waktu, status aktif/jeda)
    Sales->>App: Buat produk (nama, deskripsi, nilai jual)
    Sales->>App: Buat Campaign, pilih produk, & tentukan target (ICP)

    Note over Sales,Micro: 2. Eksekusi Campaign (Manual vs Full Otomatis)
    alt Mode Persetujuan Manual (Dengan Verifikasi Manusia)
        App->>App: Jalankan Discovery, Profile, Scout & Verify, skor, & buat draf pesan
        App-->>Sales: Tampilkan daftar prospek, alasan kecocokan, & draf pesan
        Sales->>App: Verifikasi manusia (tinjau, sunting bila perlu, & setujui pengiriman)
        App->>Micro: Kirim pesan yang sudah disetujui
    else Mode Full Otomatis (Tanpa Verifikasi Manusia)
        Sales->>App: Tekan tombol "Jalankan Otomasi" untuk menyalakan otomasi
        App->>App: Jalankan Discovery, Profile, Scout & Verify, skor, & buat draf otomatis
        App->>App: Cek Pengaturan jadwal boleh kirim (hari, jam, zona waktu, status aktif)
        opt Di luar jadwal aktif atau jadwal dijeda
            App->>App: Tahan pesan di antrean hingga jadwal aktif berikutnya
        end
        App->>Micro: Langsung kirim pesan tanpa verifikasi manusia saat masuk jadwal aktif
    end

    Note over Micro,Prospect: 3. Pengiriman & Sinkronisasi Kanal Venturo
    Micro->>Prospect: Kirim pesan lewat akun WhatsApp / Email resmi Venturo
    Note right of Micro: Pesan keluar tercatat di WA/Email Venturo

    Note over Sales,Prospect: 4. Balasan & Tindak Lanjut
    Prospect-->>Micro: Balas pesan lewat WhatsApp / Email Venturo
    Micro-->>App: Teruskan & sinkronkan balasan ke Sales Inbox
    App-->>Sales: Tampilkan percakapan & saran balasan AI di Sales Inbox
    Sales->>App: Setujui atau tulis balasan lanjutan
    App->>Micro: Kirim balasan lanjutan ke prospek
    Micro->>Prospect: Sampaikan balasan lewat WA / Email Venturo
```

Ringkasan tahapan utama pada alur di atas:

1. Di menu Pengaturan, tim sales menentukan kapan saja pesan boleh dikirimkan dengan memilih hari aktif, jam mulai hingga jam selesai, zona waktu, serta status aktif atau jeda jadwal.
2. Tim sales mendaftarkan informasi produk, lalu membuat campaign dengan memilih produk tersebut dan menentukan target perusahaan (industri, lokasi, serta jabatan kontak yang dituju).
3. Pada mode manual, sistem mencari prospek dan menyusun draf pesan terlebih dahulu, lalu menunggu verifikasi dan persetujuan tim sales sebelum pesan dikirim.
4. Pada mode full otomatis, tim sales cukup menekan tombol **Jalankan Otomasi** agar sistem menyala. Setelah menyala, otomasi langsung mencari prospek, menganalisis situs web, memverifikasi kontak, membuat draf, dan mengirim pesan tanpa verifikasi manusia selama waktu pengiriman masuk dalam jadwal aktif di Pengaturan (atau menahannya di antrean jika di luar jadwal).
5. NexLeads menyerahkan pengiriman ke microservice WhatsApp/Email Venturo agar pesan keluar terkirim lewat akun resmi Venturo. Ketika prospek membalas ke WhatsApp atau email Venturo, microservice meneruskan balasan tersebut ke Sales Inbox di NexLeads untuk ditindaklanjuti.

---

## 3. Tools yang Digunakan Harvey (Versi Singkat)

NexLeads mengadopsi alur kerja dari sistem **Harvey (Sellbird)** untuk memisahkan pekerjaan pencarian fakta secara terprogram dari proses penilaian dan penulisan oleh AI. Berikut ringkasan tools yang digunakan Harvey pada setiap tahap:

| Tahap | Tools di Harvey | Fungsi Singkat |
| --- | --- | --- |
| Discovery (cari perusahaan) | OpenStreetMap, Nominatim, Serper, TinyFish, DataForSEO (Business Listings, SERP, Google Maps), Scavio | Mencari daftar perusahaan sesuai kata kunci dan lokasi target, lalu menormalkan data serta mencegah duplikasi. |
| Profiling (analisis website) | HTTP client, HTML parser (aturan & regex), feed lowongan ATS (Greenhouse, Lever, Ashby, Workable) | Membaca halaman situs perusahaan untuk mendeteksi sinyal kebutuhan (misalnya belum ada fitur tertentu, aktivitas iklan, atau lowongan kerja). |
| Scout (cari kontak) | HTML parser (Schema.org), Hunter, mesin pencari fallback (DuckDuckGo, Bing, Google, Serper, TinyFish), jalur opsional LinkedIn | Mengambil nama dan jabatan pengambil keputusan dari halaman tim/tentang kami atau menggunakan email inbox resmi bila kontak personal tidak tersedia. |
| Verify (cek email) | Pengecekan DNS/MX, Hunter, Reoon, ZeroBounce | Menemukan pola email perusahaan dan memeriksa status keaktifan email (`verified`, `risky`, `guess`, atau `invalid`) sebelum dihubungi. |
| Scoring & penulisan pesan | LLM (runtime Claude Code / Codex) dan aturan skor deterministik | Menilai kecocokan perusahaan dan kontak, lalu menyusun catatan personalisasi serta draf pesan dan saran balasan. |
| Penyimpanan & operasional | SQLite, FastAPI, scheduler (quiet hours & pre-send gate), dan pengirim email (Gmail, Microsoft, SMTP, Instantly) | Menyimpan riwayat perusahaan/kontak/observasi, menyajikan dashboard, menjaga aturan jam kirim, dan menjalankan pengiriman email. |

**Penyesuaian di NexLeads:** Di Harvey, pengiriman pesan dan pembacaan balasan terhubung langsung ke provider email (Gmail, Microsoft, SMTP, atau Instantly) dengan aturan quiet hours bawaan. Pada NexLeads, tahap pengiriman dan sinkronisasi balasan diarahkan ke **Microservice WhatsApp dan Email Venturo** agar mendukung dua kanal sekaligus, seluruh riwayat percakapan tetap tersimpan di kanal resmi Venturo, dan jam kirim otomatis mengikuti jadwal yang diatur pengguna pada halaman Pengaturan.
