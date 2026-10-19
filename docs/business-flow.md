# NexLeads — Business Flow, Use Cases, dan Alternatif Pendekatan

Dokumen ini menjelaskan alur bisnis NexLeads, pilihan sumber data prospek, proses riset AI, strategi outreach, pengelolaan percakapan, serta use case dan edge case yang relevan.

---

## 1. Ringkasan Eksekutif

**NexLeads** adalah platform *AI-assisted B2B lead discovery and outreach* yang membantu tim sales menemukan calon perusahaan pelanggan, mengenali orang atau kanal kontak yang relevan, memahami karakteristik masing-masing perusahaan, menyiapkan pesan yang dipersonalisasi, mengirim pesan setelah disetujui pengguna, dan menangani percakapan lanjutan melalui **Sales Inbox**.

**Nilai utama:** NexLeads tidak berhenti pada *daftar nama perusahaan*. Hasil akhir yang ditawarkan adalah *daftar prospek yang siap ditindaklanjuti*, lengkap dengan dasar riset, rekomendasi target kontak, strategi pendekatan, draf pesan, serta riwayat komunikasi.

**Alur bisnis inti:**

1. Pengguna membuat **Campaign** dan menentukan sasaran atau *Ideal Customer Profile* (ICP).
2. NexLeads **secara otomatis** menelusuri perusahaan yang sesuai dengan ICP. Untuk fokus B2B perusahaan besar/manufaktur, pencarian berbasis Google/web dan penilaian kesesuaian secara semantik adalah pilihan utama.
3. Sistem menyusun **daftar perusahaan sekaligus kontak-kontaknya di dalam Campaign**. Setiap kontak menyimpan informasi tentang siapa pemiliknya, jabatan/peran, sumber, dan tingkat keyakinan data.
4. Sistem meneliti setiap perusahaan, memisahkan fakta dari hipotesis, lalu memberikan rekomendasi **kontak mana yang sebaiknya dihubungi terlebih dahulu**, kanal yang tepat, dan alasan pendekatannya.
5. AI menyiapkan pesan email dan/atau WhatsApp yang spesifik terhadap perusahaan dan peran kontak.
6. **Pengguna memilih perusahaan, kontak, dan teks yang akan dikirim**, serta bisa menyunting atau membatalkannya. Tidak ada pengiriman awal secara otonom tanpa persetujuan.
7. Setelah pengiriman, interaksi dan balasan dikelola dalam **Sales Inbox**; pengguna dapat menindaklanjuti peluang dan mengelola status prospek.

Prioritaskan **semantic web search + company website research + email-first outreach** sebagai demonstrasi utama. Google Maps dan dokumen PDF pemerintah diperlakukan sebagai **alternatif sumber akuisisi data** yang penting untuk dibahas, namun tidak harus dibangun bersamaan sejak awal.

## 2. Masalah Bisnis yang Diselesaikan

Proses prospecting B2B tradisional sering terpecah menjadi pekerjaan manual: mencari perusahaan, mengecek apakah sesuai target, membuka website satu per satu, menemukan email/nomor atau pengambil keputusan, melakukan riset, menulis pesan, dan melacak jawaban. Hal itu berpotensi menghasilkan daftar panjang tetapi tidak relevan, pesan generik, dan tindak lanjut yang tidak konsisten.

NexLeads memusatkan pekerjaan tersebut dalam satu alur berbasis Campaign dengan **tiga hasil bisnis yang diharapkan**:

- **Efisiensi pencarian:** mengurangi pekerjaan manual menemukan dan menyeleksi prospek yang relevan.
- **Kualitas personalisasi:** membantu sales memberi alasan relevan saat menghubungi perusahaan, berdasarkan informasi yang bisa ditelusuri.
- **Kendali proses penjualan:** memungkinkan sales mengatur siapa yang akan dihubungi, pesan apa yang dikirim, dan bagaimana tindak lanjutnya.

### 2.1 Target penggunaan awal

- **Prioritas:** B2B dengan target perusahaan formal, misalnya manufaktur, supplier, distributor, dan perusahaan dengan website/profil korporasi.
- **Alternatif:** usaha lokal seperti kafe, restoran, ritel, dan UMKM yang lebih mudah ditemukan melalui Google Maps.
- **Alternatif lain:** daftar perusahaan yang diterbitkan instansi pemerintah atau asosiasi dalam bentuk PDF.

NexLeads **bukan** sekadar alat *blast* pesan. Personalisasi yang berbasis fakta, kontrol pengguna, dan pengelolaan percakapan adalah bagian inti dari produk.

## 3. Istilah dan Objek Bisnis

| Objek | Pengertian bisnis | Hubungan |
| --- | --- | --- |
| **ICP Definition** | Kriteria target ideal, misalnya industri, wilayah, skala, produk, karakteristik, dan pengecualian | Menjadi acuan satu atau lebih Campaign |
| **Campaign** | Wadah untuk satu tujuan prospecting/outreach | Memuat daftar perusahaan, kontak, hasil analisis, draft pesan, dan aktivitas |
| **Company / Lead Account** | Organisasi atau bisnis yang ditemukan | Satu perusahaan dapat memiliki banyak kontak |
| **Contact** | Individu atau kanal resmi perusahaan (misalnya email umum) yang dapat dihubungi | Terkait perusahaan; memiliki peran, sumber, dan status validasi |
| **Company Research** | Fakta dan temuan yang diperoleh mengenai sebuah perusahaan | Mendasari analisis dan pesan |
| **Outreach Recommendation** | Saran AI: kontak prioritas, kanal, alasan, sudut pendekatan | Harus bisa dilihat dan dikoreksi pengguna |
| **Outreach Draft** | Pesan yang disiapkan sebelum dikirim | Dibuat per kontak/kanal dan bisa diedit |
| **Sales Inbox** | Pusat percakapan dan tindak lanjut | Menampung konteks pesan, balasan, status, dan tindak lanjut |

**Keputusan penting:** Campaign diperlakukan sebagai **unit kerja bisnis yang sudah berisi perusahaan beserta kontaknya**; pengguna tidak harus masuk ke modul pencarian kontak terpisah untuk mengerjakan Campaign yang sama. Namun, **pencarian perusahaan dan pencarian kontak tetap dua proses internal yang berbeda** karena kemungkinan hasilnya tidak selalu lengkap pada waktu yang sama.

> **Contoh:** Campaign “Produsen makanan Jawa Timur” berisi 45 perusahaan sesuai kriteria. Dari 45 perusahaan, 30 mempunyai minimal satu kontak layak, 10 baru mempunyai email umum, dan 5 belum mempunyai kontak. Semuanya tetap bisa dilihat di Campaign dengan status yang berbeda; angka hanya ilustrasi, bukan target sistem.

## 4. Business Flow Utama (*Happy Path*)

```mermaid
flowchart TD
    A[User membuat Campaign dan menetapkan ICP] --> B[Sistem melakukan penemuan perusahaan otomatis]
    B --> C[Seleksi relevansi dan deduplikasi]
    C --> D[Research profil perusahaan dan pengayaan kontak]
    D --> E[AI menyusun insight, urutan kontak, dan strategi outreach]
    E --> F[AI menyiapkan draft email / WhatsApp]
    F --> G{User review dan approval}
    G -->|Edit atau tolak| F
    G -->|Approve sebagian / seluruh pilihan| H[Pengiriman ke kontak terpilih]
    H --> I[Sales Inbox: status, balasan, dan riwayat]
    I --> J{Ada respons?}
    J -->|Ya| K[Kualifikasi, balas, atau tindak lanjut manual]
    J -->|Belum| L[Pengingat atau usulan follow-up]
    L --> G
    K --> M[Update status prospek]
```

### Tahap 1 — Campaign dibuat

**Aksi pengguna:** menetapkan nama Campaign, ICP/target, tujuan pendekatan, deskripsi produk/jasa yang dijual, serta batas atau kuota pencarian jika tersedia.

**Aksi sistem:** menerjemahkan sasaran ke sejumlah variasi *search intent* dan kriteria relevansi.

**Output:** Campaign berstatus **Draft / Ready to Discover**.

Pengguna tidak diwajibkan memilih Google/Maps/PDF setiap kali membuat Campaign. Sumber data ditentukan otomatis oleh sistem berdasarkan tipe prospek; pilihan sumber boleh terlihat sebagai pengaturan lanjutan atau transparansi hasil.

### Tahap 2 — Penemuan perusahaan otomatis

**Aksi sistem:** menjalankan beberapa kueri pencarian kontekstual, mengumpulkan kandidat perusahaan, membaca informasi awal, menghapus duplikasi, dan menentukan kesesuaian terhadap ICP.

Penting: istilah **“semantic Google search”** dalam NexLeads berarti **AI menyusun dan memperluas kueri berdasarkan makna kebutuhan pengguna, kemudian menilai relevansi hasil secara semantik**. Ini tidak diasumsikan sebagai sebuah fitur/API Google bernama “semantic search”.

**Output:** perusahaan kandidat dengan nama, website, lokasi, bidang usaha, ringkasan alasan relevan, dan sumber asal.

### Tahap 3 — Penelitian perusahaan dan penemuan kontak

**Aksi sistem:** membuka profil/website publik perusahaan secara wajar dan sesuai izin, membaca halaman seperti About, Products, Services, Contact, dan informasi penting lainnya; kemudian mencari kontak resmi atau individu yang relevan jika tersedia.

**Output:** profil per perusahaan, bukti/sumber informasi, daftar kontak, jabatan/fungsi masing-masing, kanal tersedia, dan kualitas data.

**Aturan:** jika kontak personal tidak ditemukan, jangan mengarang nama, jabatan, email, atau nomor. Tandai sebagai **kontak umum** atau **contact not found**.

### Tahap 4 — Analisis peluang dan strategi pendekatan

**Aksi AI:** menilai apakah perusahaan sesuai ICP, merangkum fakta yang dapat dipertanggungjawabkan, membuat *hipotesis kebutuhan* jika diperlukan, dan menentukan urutan orang/kanal kontak.

**Output minimal per perusahaan:**

- Ringkasan perusahaan dan kesesuaian ICP.
- Bukti yang relevan dan tautan sumber.
- Peluang pendekatan / kemungkinan kebutuhan **dengan label hipotesis**, bukan fakta pasti.
- Daftar kontak beserta urutan prioritas dan alasannya.
- Kanal yang disarankan, misalnya email formal untuk korporasi atau WhatsApp untuk bisnis lokal **jika memenuhi persyaratan kanal**.
- Sudut pesan (*outreach angle*) dan risiko ketidakakuratan.

### Tahap 5 — AI menyusun draf pesan

Draf harus disesuaikan dengan perusahaan, kontak, kanal, dan proposisi nilai pengguna. Dalam satu perusahaan, pesan kepada *Purchasing Manager* tidak harus sama dengan pesan kepada direktur atau email `info@...`.

**Output:** alternatif draf per kontak (misalnya singkat, formal, atau berbasis pertanyaan), dilengkapi alasan pemilihan pesan. Draf **bukan** instruksi otomatis untuk mengirim.

### Tahap 6 — Kurasi dan persetujuan pengguna

Pengguna dapat:

1. Memilih hanya perusahaan tertentu dari Campaign.
2. Memilih kontak A tetapi melewati kontak B di perusahaan yang sama.
3. Melihat alasan AI mengurutkan kontak.
4. Memilih/mengedit teks, mengganti kanal bila sesuai aturan, dan menolak seluruh draf.
5. Menyetujui pengiriman per pesan atau dalam seleksi massal dengan pratinjau yang jelas.

**Prinsip utama:** “AI merekomendasikan; manusia menentukan siapa, apa, dan kapan yang dikirim.”

### Tahap 7 — Pengiriman dan Sales Inbox

Sistem mengeksekusi pesan yang **secara eksplisit telah disetujui**, mencatat status pengiriman yang tersedia dari penyedia kanal, dan mengaitkannya ke kontak/perusahaan/Campaign.

Di **Sales Inbox**, pengguna melihat balasan, menangani percakapan, memberi label prospek, dan menyiapkan tindak lanjut. AI boleh menyarankan jawaban dan follow-up, tetapi pengiriman tindak lanjut tetap melalui persetujuan pengguna pada fase awal.

## 5. Sumber Akuisisi Data: Tiga Case Utama

Sumber-sumber berikut merupakan **alternatif strategi data**, bukan kewajiban yang harus aktif serentak di MVP.

| Case | Sumber & sasaran yang cocok | Cara kerja bisnis | Keunggulan | Keterbatasan dan risiko | Prioritas |
| --- | --- | --- | --- | --- | --- |
| **A. Web/Google semantic discovery** | Perusahaan manufaktur, supplier, distributor, enterprise | AI menyusun kueri semantik → menemukan website/perusahaan → mengecek profil perusahaan → menelusuri kontak | Mendukung target B2B dan riset profil lebih mendalam | Ranking search bukan bukti validitas; informasi situs bisa tidak lengkap | **Utama / MVP** |
| **B. Google Maps / place discovery** | Kafe, restoran, toko, jasa lokal, UMKM | Sistem mencari kategori dan wilayah → mengidentifikasi bisnis → validasi kanal bisnis/website | Baik untuk bisnis berbasis lokasi | Data kontak/penyimpanan/penggunaan konten Maps terikat ketentuan penyedia; tidak selalu ada pemilik bisnis | **Alternatif** |
| **C. Dokumen PDF pemerintah** | Direktori pabrik, industri, perusahaan yang tercantum dalam publikasi resmi | PDF disediakan/didapat secara sah → teks dan tabel diekstraksi → perusahaan dinormalisasi → pencarian semantik → enrichment web | Basis kandidat spesifik dan bisa diaudit ke dokumen | PDF scan, struktur tabel rusak, data lama, nama tidak konsisten, kontak jarang ada | **Alternatif / validasi konsep** |

### 5.1 Case A — Semantic web search (pilihan utama)

**Contoh input:** “Temukan produsen kemasan plastik untuk industri makanan di Jawa Timur yang potensial membutuhkan solusi [produk/jasa pengguna].”

**Alur:**

1. Sistem menurunkan beberapa variasi kueri (*manufacturer*, *pabrik kemasan*, *supplier food packaging*, wilayah, produk).
2. Hasil dideduplicasi dan dibandingkan dengan ICP.
3. Sistem meneliti website/profil publik perusahaan dan mencari kontaknya.
4. AI menyusun alasan kesesuaian, peran prioritas, dan draft email yang relevan.

**Case khusus:** apabila hasil berisi direktori/agregator, sistem berusaha menemukan **perusahaan aslinya**, bukan otomatis memasukkan situs direktori sebagai perusahaan target.

### 5.2 Case B — Google Maps untuk usaha lokal

**Contoh input:** “Temukan kafe independen di Surabaya untuk penawaran layanan X.”

**Alur:** lokasi + kategori → daftar kandidat usaha → identifikasi website/kanal resmi → cek kecocokan → kumpulkan kontak resmi yang boleh digunakan → saran pesan.

**Catatan keputusan:** kasus ini cocok untuk menjelaskan fleksibilitas produk, tetapi **tidak sejalan dengan fokus demo utama B2B korporasi**. Jika memakai Places API, bisnis harus mempertimbangkan batas penyimpanan, atribusi, dan penggunaan data menurut kebijakan Google. Jangan mengasumsikan scraping serta penyimpanan data Maps dalam jumlah besar selalu diperbolehkan.

### 5.3 Case C — PDF pemerintah sebagai kumpulan kandidat

**Contoh input:** “Gunakan PDF daftar industri manufaktur dari instansi pemerintah untuk menemukan produsen komponen otomotif yang relevan.”

**Alur:**

1. Pengguna menyediakan dokumen PDF, atau sistem mengambil dokumen dari sumber publik resmi yang pengguna berhak gunakan.
2. Sistem mengekstraksi tabel/teks; jika PDF hasil scan, menggunakan pembacaan dokumen/OCR bila diperlukan.
3. Nama perusahaan, alamat, sektor, dan keterangan dinormalisasi.
4. Sistem melakukan **pencarian semantik dalam data hasil ekstraksi** sesuai ICP.
5. Nama perusahaan yang terpilih diteliti kembali melalui sumber terkini untuk mencari website, kontak, dan validasi keberadaan.
6. Hasil masuk ke Campaign dengan label sumber PDF dan tingkat keyakinan.

**Catatan penting:** PDF **bukan jaminan informasi kontak atau kondisi perusahaan masih aktual**. Data PDF menjadi *seed list*, bukan satu-satunya dasar untuk mengirim pesan.

### 5.4 Pemilihan sumber secara otomatis

**Aturan pemilihan sumber:**

- Jika ICP mengarah ke perusahaan korporasi/manufaktur → **semantic web search lebih dulu**.
- Jika ICP mengarah ke bisnis lokal berbasis tempat → **place discovery dapat dipertimbangkan**, dengan pengecekan lisensi/kebijakan sumber.
- Jika terdapat daftar/dokumen perusahaan terkurasi → **PDF/dataset dapat menjadi sumber kandidat**, lalu dilengkapi dengan riset web.
- Jika sumber pertama tidak cukup → sistem dapat menyarankan perluasan kueri atau sumber kedua, **tanpa otomatis mencampur data dengan asal-usul yang tidak jelas**.

## 6. Pengurutan Kontak oleh AI (*Contact Prioritization*)

Setiap kontak memiliki keterangan siapa pemilik kontak tersebut. AI kemudian merekomendasikan **urutan outreach**, bukan sekadar menampilkan semua email/nomor dalam urutan acak.

**Contoh informasi kontak:** nama (jika terverifikasi), jabatan/fungsi, perusahaan, email/WhatsApp, apakah individu atau kanal umum, sumber, status validasi, dan tanggal pengecekan.

**Dasar penentuan urutan:**

1. **Kecocokan fungsi:** apakah peran kontak terkait langsung dengan nilai produk/jasa yang ditawarkan?
2. **Wewenang atau pengaruh:** pengambil keputusan, influencer, penjaga gerbang, atau kanal umum.
3. **Keyakinan identitas dan kanal:** kontak publik terverifikasi lebih diutamakan daripada tebakan email.
4. **Kesesuaian kanal:** email korporat untuk komunikasi formal; WhatsApp hanya jika konteks dan izin mendukung.
5. **Riwayat interaksi:** hindari kontak yang sudah dihubungi, sedang ditangani, atau meminta tidak dihubungi lagi.

**Ilustrasi:** untuk menjual solusi optimasi proses pengadaan, *Procurement/Purchasing Manager* mungkin lebih relevan dibanding staf marketing. Namun untuk solusi pemasaran, urutan tersebut bisa berbalik. **Tidak ada jabatan yang secara universal menjadi prioritas nomor satu.**

AI harus menjelaskan rekomendasi dalam bahasa bisnis, misalnya: “Kontak ini diprioritaskan karena perannya berkaitan langsung dengan proses pengadaan; profil jabatan tertera pada sumber publik.”

Jika hanya ada `info@perusahaan.com`, NexLeads boleh merekomendasikannya sebagai **jalur umum**, bukan berpura-pura bahwa alamat itu milik direktur.

## 7. Riset AI: Metode yang Dipertimbangkan

Pertanyaan bisnisnya bukan “agent mana yang paling canggih?”, melainkan **metode mana yang paling konsisten menghasilkan perusahaan, kontak, dan insight yang layak ditindaklanjuti dengan biaya serta kontrol yang masuk akal**.

| Pendekatan | Cara kerja | Kelebihan | Kekurangan | Kapan paling cocok |
| --- | --- | --- | --- | --- |
| **A. Workflow terstruktur / deterministik** | Tahap pencarian, ekstraksi, seleksi, analisis, dan penyusunan pesan ditetapkan; AI dipakai pada titik tertentu | Lebih terukur, mudah diaudit, hasil lebih konsisten, pembatasan biaya lebih jelas | Kurang luwes pada website yang tidak konsisten | **Jalur utama pencarian massal** |
| **B. Agentic web research** dengan **Hermes Agent** atau **OpenClaw** | Agent memutuskan tindakan browser dan sumber berikutnya sesuai konteks | Lebih fleksibel menghadapi website yang berbeda-beda dan riset mendalam | Lebih sulit diprediksi durasi/biaya, potensi kesalahan navigasi, butuh kontrol akses dan guardrail | **Fallback pada situs sulit / riset terbatas** |
| **C. Hybrid** | Workflow terstruktur untuk mayoritas lead; agent dipanggil hanya jika ada kebutuhan khusus atau data kurang | Menjaga konsistensi sekaligus fleksibel | Perlu aturan jelas kapan agent dipakai | **Rekomendasi desain NexLeads** |

### 7.1 Opsi Tools AI untuk Ekstraksi Data

NexLeads dapat menggunakan beberapa tools untuk mengambil dan mengolah informasi perusahaan dari website maupun dokumen. Pemilihannya disesuaikan dengan karakteristik sumber data, mulai dari website sederhana hingga halaman interaktif dan PDF.

| Tools | Fungsi untuk NexLeads | Contoh penggunaan |
| --- | --- | --- |
| **Firecrawl** | Mengambil konten website dan mengekstraksi informasi menjadi teks atau data terstruktur. | Mengambil profil bisnis, produk/layanan, alamat, serta informasi kontak dari website perusahaan. |
| **Crawl4AI** | Melakukan crawling dan ekstraksi data website, termasuk dengan bantuan LLM, melalui pendekatan open-source yang dapat dikelola sendiri. | Menelusuri sejumlah halaman perusahaan dan menyusun hasilnya menjadi data profil serta kontak yang konsisten. |
| **Browser Use** | Memanfaatkan AI untuk menavigasi dan berinteraksi dengan halaman web secara kontekstual. | Membuka menu *About Us*, *Our Team*, atau *Contact* pada website dinamis untuk mencari informasi yang tersebar. |
| **Hermes Agent** | Menggabungkan web search, ekstraksi halaman, dan navigasi browser dalam proses riset bertahap. | Meneliti perusahaan dari beberapa sumber publik ketika informasi pada website utamanya belum cukup. |
| **OpenClaw** | Menjalankan interaksi browser berbantuan agent untuk menelusuri situs yang memerlukan beberapa langkah navigasi. | Menavigasi halaman direktori atau website perusahaan yang informasinya tidak dapat diambil dari satu halaman saja. |
| **Playwright + DeepSeek** | Mengotomatiskan pengambilan konten halaman dengan alur yang ditentukan, lalu menggunakan AI untuk memahami dan menstrukturkan hasilnya. | Mengambil data dari halaman dengan pola berulang, kemudian mengidentifikasi nama perusahaan, bidang usaha, dan kontak. |
| **Docling** | Mengekstraksi teks, tabel, dan informasi dari PDF, termasuk dokumen hasil pemindaian dengan dukungan OCR. | Mengubah PDF daftar industri dari pemerintah menjadi daftar kandidat perusahaan yang dapat dicari secara semantik. |

**Contoh penerapan pada NexLeads:** sistem menemukan website perusahaan melalui semantic search, menggunakan Firecrawl atau Crawl4AI untuk mengambil profil dan halaman kontak, lalu DeepSeek menyusun informasi ke dalam data perusahaan yang terstruktur. Jika halaman sulit dinavigasi, sistem dapat memakai Browser Use, Hermes Agent, atau OpenClaw. Untuk sumber PDF pemerintah, sistem dapat menggunakan Docling sebelum melakukan pencarian semantik pada hasil ekstraksi.

Informasi yang diambil meliputi **nama perusahaan, sektor industri, lokasi, website resmi, produk atau layanan, nama dan jabatan pemilik kontak (jika tersedia), email/nomor bisnis yang dipublikasikan, serta tautan sumber**. Hasil ekstraksi perlu diperiksa relevansi dan kejelasan sumbernya sebelum dipakai untuk rekomendasi reachout.

### 7.2 Rekomendasi model: DeepSeek

**DeepSeek diposisikan sebagai kandidat model utama** untuk:

- memperluas kueri pencarian dan menilai relevansi;
- ekstraksi/normalisasi informasi;
- merangkum profil perusahaan;
- membuat analisis peluang dan memberi label hipotesis;
- menyarankan ranking kontak serta kanal;
- menyusun dan merevisi pesan outreach.

**Catatan:** DeepSeek adalah *language model provider*, bukan pengganti Google Search, data perusahaan, atau alat browser. Kapabilitas model dan harga API dapat berubah; pemilihan versi model sebaiknya diuji terhadap biaya, akurasi, keluaran terstruktur, dan kualitas bahasa Indonesia, bukan berdasarkan nama model saja.

### 7.3 Kapan agent perlu dijalankan?

Gunakan agent hanya ketika ada manfaat yang dapat dijelaskan, misalnya website memakai navigasi kompleks, kontak berada pada beberapa subhalaman publik, atau informasi kontradiktif memerlukan pemeriksaan tambahan. **Jangan** membiarkan agent menjelajah tanpa batas, mencoba menembus CAPTCHA/pembatasan akses, mengakses informasi privat, atau memulai outreach tanpa persetujuan.

Tampilkan status semacam “research lengkap”, “data terbatas”, atau “perlu review”, serta alasan mengapa riset lanjutan dilakukan.

## 8. Strategi Kanal: Email dan WhatsApp

Produk mendukung **email + WhatsApp** dalam kerangka bisnis yang sama. **Email menjadi pilihan utama untuk target korporasi/manufaktur**, sedangkan WhatsApp dapat relevan untuk usaha lokal atau relasi yang memilih kanal itu. Pilihan akhir ditentukan per kontak dan kebijakan kanal.

| Situasi | Rekomendasi kanal | Alasan |
| --- | --- | --- |
| Perusahaan besar, tersedia email resmi/personalia yang relevan | **Email** | Format profesional dan cocok untuk pitch yang butuh konteks |
| Perusahaan besar, hanya ada nomor telepon umum | **Jangan otomatis menganggap WhatsApp valid** | Perlu memastikan nomor/konteks dapat dipakai dan persetujuan yang sesuai |
| Kafe/UMKM dengan kanal WhatsApp bisnis dan izin yang relevan | **WhatsApp** dapat dipertimbangkan | Umumnya lebih praktis untuk komunikasi singkat, tetapi tidak otomatis boleh dikirimi pesan promosi |
| Penerima meminta pindah kanal | Kanal yang diminta, setelah verifikasi | Mengikuti preferensi penerima |
| Kontak memilih berhenti dihubungi | **Tidak ada kanal** | Terapkan *do-not-contact* lintas Campaign dan kanal |

### 8.1 Aturan komunikasi

- Outreach pertama **hanya** dikirim ke pesan yang sudah dipilih dan disetujui pengguna.
- WhatsApp Business Platform memiliki kebijakan khusus seputar **opt-in**, *approved template* untuk pesan yang diinisiasi bisnis, dan *customer service window* 24 jam; karena itu WhatsApp tidak boleh diperlakukan sebagai *bulk cold messaging* bebas.
- Email B2B tetap perlu mempertimbangkan ketentuan privasi, dasar pemrosesan data, identitas pengirim, dan cara berhenti dihubungi.
- Sebelum pesan dikirim, sistem memeriksa duplikasi outreach, status kontak, serta kanal yang valid.
- Perpindahan otomatis dari email ke WhatsApp **tidak disarankan** tanpa konteks yang sah dan persetujuan pengguna.

### 8.2 Contoh pesan (ilustratif, bukan hasil riset nyata)

**Email formal kepada perusahaan manufaktur**

**Subjek:** Potensi diskusi terkait [kebutuhan/proses yang relevan] di [Nama Perusahaan]

> Yth. Bapak/Ibu [Nama/Jabatan],  
> Saya [Pengirim] dari [Perusahaan Pengirim]. Kami membantu perusahaan di bidang [kategori solusi] untuk [manfaat bisnis]. Dari informasi publik mengenai [Nama Perusahaan], kami melihat perusahaan bergerak di [bidang yang telah diverifikasi].  
> Apakah Bapak/Ibu merupakan pihak yang tepat untuk berdiskusi mengenai [topik]? Jika berkenan, saya dapat mengirimkan ringkasan singkat terlebih dahulu.  
> Salam, [Pengirim]

**WhatsApp bisnis lokal (hanya bila layak dan diizinkan oleh kebijakan kanal)**

> Halo, saya [Nama] dari [Bisnis]. Apakah ini kanal yang tepat untuk membicarakan kerja sama terkait [solusi]? Jika tidak relevan, tidak perlu dilanjutkan. Terima kasih.

**Aturan personalisasi:** teks tidak boleh mengklaim “kami mengetahui masalah X terjadi di perusahaan Anda” jika AI hanya menduga hal tersebut.

## 9. Sales Inbox dan Siklus Percakapan

Sales Inbox bukan fitur tambahan kosmetik, melainkan **lanjutan alami Campaign**: setelah prospek ditemukan dan dihubungi, nilai bisnis berpindah ke pengelolaan respons serta progres peluang.

**Kemampuan bisnis yang dituju:**

- Melihat percakapan yang terhubung ke perusahaan, kontak, Campaign, dan kanal.
- Memilah *unread, awaiting reply, interested, follow-up needed, not interested, do not contact*, dan sejenisnya.
- Mengetahui siapa *owner* percakapan bila nantinya digunakan oleh tim sales.
- Memungkinkan pengguna membalas manual atau memilih saran balasan AI.
- Mencatat aktivitas dan keputusan agar follow-up tidak hilang.
- Memblokir follow-up ketika penerima menolak/opt-out.

Jika penerima membalas, NexLeads bisa membantu mengklasifikasikan intent (*tertarik, minta informasi, salah kontak, keberatan, menolak*) dan membuat draf jawaban, tetapi sebaiknya tidak otomatis membalas isi negosiasi tanpa persetujuan.

### 9.1 Status yang mudah dipahami pengguna

| Level | Contoh status | Makna |
| --- | --- | --- |
| Campaign | Draft, Discovering, Researching, Ready for Review, Active, Paused, Completed | Posisi proses Campaign |
| Perusahaan | Candidate, Qualified, Insufficient Data, Rejected, In Outreach, In Conversation | Kesiapan dan tahap sales |
| Kontak | Found, Unverified, Verified, Prioritized, Unreachable, Do Not Contact | Kualitas dan kelayakan kanal |
| Pesan | Draft, Approved, Queued, Sent, Delivered (jika tersedia), Failed | Riwayat pengiriman; **delivered tidak sama dengan dibaca** |
| Percakapan | Awaiting Reply, Replied, Interested, Follow-Up, Not Interested, Closed | Kelanjutan relasi dengan prospek |

Status ini merupakan **contoh business state**, bukan kewajiban membuat seluruhnya sebagai field teknis sejak MVP.

## 10. Daftar Use Case (*Business Cases*)

| ID | Use case | Hasil yang diharapkan |
| --- | --- | --- |
| UC-01 | Pengguna membuat Campaign dengan ICP industri/wilayah | Campaign siap dipakai untuk discovery |
| UC-02 | Sistem menemukan perusahaan melalui pencarian semantik | Kandidat perusahaan dengan alasan relevan |
| UC-03 | User melihat daftar perusahaan plus kontak dalam satu Campaign | Tidak perlu berpindah ke proses kontak terpisah |
| UC-04 | Satu perusahaan memiliki banyak kontak berbeda | Masing-masing diberi peran dan urutan outreach |
| UC-05 | AI meneliti perusahaan dan mencari bukti | Insight dapat dibaca bersama sumber |
| UC-06 | AI merekomendasikan kontak serta kanal utama | User paham siapa yang diprioritaskan dan mengapa |
| UC-07 | AI membuat beberapa draft | User memilih teks paling sesuai atau mengedit |
| UC-08 | User menyetujui hanya sebagian lead/kontak | Hanya seleksi yang dikirim |
| UC-09 | Pesan dikirim lewat email | Aktivitas tercatat dan balasan dikaitkan ke prospek |
| UC-10 | Pesan WhatsApp digunakan saat memenuhi persyaratan | Percakapan/aktivitas tercatat dalam Sales Inbox |
| UC-11 | Calon pelanggan membalas atau menunjukkan ketertarikan | Status diperbarui dan user dapat merespons |
| UC-12 | Sistem memberi rekomendasi follow-up | Pengguna dapat memilih, mengubah, atau menolak |
| UC-13 | Sumber data berupa Google Maps untuk UMKM | Usaha lokal terpetakan sebagai kandidat |
| UC-14 | Sumber data berupa PDF pemerintah | Kandidat hasil PDF dapat dicari dan diperkaya dengan web |
| UC-15 | Perusahaan sudah ada di Campaign lain | Identitas disatukan; histori menghindari kontak berulang yang tidak disengaja |
| UC-16 | User menghentikan Campaign | Pencarian/pesan terjadwal yang belum dikirim tidak diteruskan tanpa instruksi baru |

## 11. Alternative Flow dan Edge Case yang Perlu Dipikirkan

| ID | Kondisi / case | Perilaku sistem yang direkomendasikan | Dampak bagi pengguna |
| --- | --- | --- | --- |
| EX-01 | Google search tidak menemukan kandidat relevan | Perluas sinonim/kueri dalam batas yang wajar; tampilkan alasan jika kosong | User dapat memperlonggar ICP atau mengganti target |
| EX-02 | Hasil search didominasi direktori/agregator | Telusuri perusahaan asal; jangan masukkan agregator sebagai lead otomatis | Daftar lebih bersih |
| EX-03 | Nama perusahaan sama/mirip | Cocokkan website, alamat, identitas publik; tandai ambigu | Mencegah duplikasi palsu atau penggabungan keliru |
| EX-04 | Website tidak tersedia / halaman error | Cari sumber publik alternatif; beri label *limited research* | Lead tetap terlihat tetapi confidence turun |
| EX-05 | Kontak personal tidak ditemukan | Gunakan kanal umum jika layak; tandai bukan decision maker | Jangan memalsukan pemilik kontak |
| EX-06 | Kontak hanya ditemukan di sumber meragukan | Jangan rekomendasikan kirim otomatis; minta review atau abaikan | Mengurangi risiko salah target |
| EX-07 | Ada beberapa jabatan yang sama-sama masuk akal | AI tampilkan ranking dengan alasan dan alternatif | User bisa memilih prioritas berbeda |
| EX-08 | Tidak cukup bukti untuk menyimpulkan kebutuhan | Tampilkan fakta + hipotesis; draf bersifat eksploratif | Menghindari pesan yang terlalu mengasumsikan |
| EX-09 | Dua sumber memberi informasi bertentangan | Simpan keduanya; prioritaskan data yang lebih kuat/terkini; tandai konflik | User melihat ketidakpastian |
| EX-10 | Perusahaan ditemukan dari PDF lama | Verifikasi kembali melalui sumber terkini | Tidak mengandalkan alamat/aktivitas usang |
| EX-11 | PDF hasil scan/tabel sulit dibaca | Coba OCR/ekstraksi ulang dan sampling review | Tidak memasukkan baris yang salah sebagai perusahaan |
| EX-12 | Perusahaan ada, tapi tidak ada kontak yang dapat dihubungi | Status *Contact Not Found*; sisihkan dari antrean pengiriman | Tidak ada pesan tanpa penerima valid |
| EX-13 | Satu perusahaan berada pada dua Campaign aktif | Cek histori & kepemilikan lead sebelum kirim | Menghindari spam lintas Campaign |
| EX-14 | User menolak pesan AI | Simpan keputusan; izinkan edit atau generate ulang | User tetap memegang kendali |
| EX-15 | User menyetujui 10 dari 50 kontak | Kirim hanya 10 pilihan yang jelas | Seleksi tidak meluas diam-diam |
| EX-16 | Provider email/WhatsApp gagal mengirim | Catat alasan; jangan menganggap pesan terkirim; retry terkendali setelah validasi | Riwayat bisa diaudit; risiko kirim ganda berkurang |
| EX-17 | Penerima membalas “bukan orang yang tepat” | Update status; minta referensi bila relevan dan sesuai kebijakan | Urutan kontak bisa diperbaiki |
| EX-18 | Penerima meminta tidak dihubungi | Tambah *suppression / do-not-contact* lintas Campaign | Tidak dikontak ulang |
| EX-19 | Penerima membalas di WhatsApp setelah outreach email | Kaitkan percakapan ke identitas yang sama **hanya jika benar-benar terverifikasi** | Konteks kanal tidak tercecer |
| EX-20 | AI/agent melakukan riset terlalu lama atau mahal | Batasi tahapan, halaman, dan biaya; berhenti dengan status parsial | Biaya dapat diprediksi |
| EX-21 | Website meminta login/CAPTCHA atau melarang ekstraksi | Hentikan jalur itu; gunakan sumber legal lain atau tandai tidak tersedia | Menghindari akses tak berizin |
| EX-22 | Kontak dipindah jabatan / email bouncing | Tandai tidak valid, cari kontak pengganti jika layak | Tidak terus mengirim ke kontak salah |
| EX-23 | Sumber data tidak mengizinkan disimpan/diolah seperti yang direncanakan | Jangan melakukan penyimpanan yang dilarang; evaluasi lisensi/API atau ganti sumber | Mengurangi risiko kepatuhan |
| EX-24 | Sales perlu menghentikan rangkaian follow-up | Pause/stop harus berpengaruh pada antrean yang belum dikirim | Pengguna tidak kehilangan kontrol |

## 12. Tiga Skenario End-to-End untuk Dipresentasikan

### Skenario 1 — Produsen manufaktur (skenario utama / demo)

**Persona:** sales B2B menawarkan solusi operasional ke perusahaan manufaktur.

1. Sales membuat Campaign target “perusahaan manufaktur makanan di Jawa Timur” dan menjelaskan nilai produk.
2. Sistem melakukan semantic web search serta menilai kecocokan hasil.
3. Sistem menampilkan daftar perusahaan **beserta kontak perusahaan yang ditemukan**, lengkap dengan sumber.
4. AI menjelaskan apa yang diketahui tentang perusahaan dan **hipotesis** potensi relevansinya.
5. AI memprioritaskan peran yang sesuai, misalnya operasional atau procurement, berdasarkan solusi yang dijual.
6. AI membuat draf **email profesional** per kontak.
7. User hanya memilih sejumlah lead, mengedit pesan, dan menyetujui pengiriman.
8. Jika muncul balasan, Sales Inbox memperbarui status dan membantu pengguna membalas atau menjadwalkan follow-up.

**Nilai demo:** memperlihatkan **rantai lengkap dari target perusahaan → temuan terverifikasi → kontak → pesan yang relevan → sales conversation**.

### Skenario 2 — Kafe/UMKM melalui Google Maps

1. Target Campaign adalah kafe independen di wilayah tertentu.
2. Sistem memilih sumber berbasis tempat dan membentuk kandidat.
3. Sumber resmi/website diperiksa untuk menilai kecocokan serta mencari kanal yang sah.
4. AI merekomendasikan pesan singkat dan kanal yang sesuai.
5. Bila WhatsApp tidak memenuhi persyaratan kebijakan atau izin, sistem **tidak memaksakan pengiriman** dan menawarkan jalur alternatif.
6. User memilih dan menyetujui hanya pesan yang layak.

**Nilai brainstorming:** membuktikan model bisnis NexLeads dapat diperluas ke segmen lokal, namun dengan aturan kanal/sumber yang berbeda.

### Skenario 3 — Direktori manufaktur dari PDF pemerintah

1. Sebuah PDF resmi memuat daftar perusahaan manufaktur.
2. Sistem mengekstraksi nama perusahaan dan atribut yang bisa dibaca.
3. Pengguna menentukan ICP yang lebih sempit; mesin pencarian semantik menyaring hasil ekstraksi.
4. Sistem memvalidasi perusahaan lewat web dan menemukan kontak publik yang relevan.
5. Perusahaan hasil validasi ditambahkan ke Campaign yang sama, lengkap dengan label asal PDF.
6. AI membuat prioritas kontak dan draft email seperti pada skenario pertama.

**Nilai brainstorming:** memisahkan **sumber penemuan kandidat** dari **proses riset dan outreach** yang tetap dapat dipakai ulang.

## 13. Rekomendasi Ruang Lingkup: MVP vs Pengembangan

| Area | MVP yang direkomendasikan | Pengembangan lanjutan |
| --- | --- | --- |
| Pembuatan Campaign | ICP + tujuan Campaign + hasil perusahaan dan kontak dalam satu layar/alur | ICP adaptif dan rekomendasi iterasi target |
| Discovery | **Semantic Google/web search** untuk B2B | Google Maps, PDF/dataset, sumber lain |
| Research | Penelusuran website dan profil publik; insight berbukti | Multi-source advanced research dan agentic fallback |
| Kontak | Peran, identitas (jika tersedia), kanal, sumber, prioritas AI | Kontak multi-sumber, validasi berlapis, rekomendasi pengganti |
| AI model | **DeepSeek sebagai kandidat utama**, dievaluasi kualitasnya | Multi-model routing bila terbukti perlu |
| Outreach | Email-first untuk korporasi, draf dan approval wajib | Integrasi WhatsApp yang memenuhi kebijakan, workflow multi-channel |
| Sales Inbox | Riwayat pesan, status, balasan, respons manual/saran AI | Tugas tim, SLA, otomatisasi lanjutan dan analitik |
| Kontrol dan keamanan | Stop/pause, deduplikasi, do-not-contact, sumber data, batas pencarian | Kebijakan lebih terperinci per organisasi dan audit lanjutan |

**Mengapa ini direkomendasikan?** Karena tesis produk yang hendak diuji adalah **apakah sistem mampu menemukan perusahaan B2B yang relevan dan menghasilkan outreach yang benar-benar lebih siap pakai**, bukan apakah semua sumber data dan semua jenis agent telah didukung sejak awal.

### 13.1 Empat indikator keberhasilan yang disarankan

1. **Qualified company rate:** persentase kandidat yang benar-benar sesuai ICP menurut audit sampel manusia.
2. **Contact usability rate:** persentase perusahaan yang memiliki minimal satu kontak/kanal yang layak dan dapat dipertanggungjawabkan.
3. **Draft acceptance rate:** persentase draf pesan yang diterima atau hanya perlu sedikit edit oleh pengguna.
4. **Reply/positive response rate:** respons setelah pengiriman yang sah, dipantau bersama jumlah pengiriman dan karakteristik Campaign.

Indikator tambahan: biaya per lead layak, durasi riset per perusahaan, rasio data duplikat, dan tingkat *bounce*/gagal kirim. **Tidak ada target angka yang ditetapkan sebelum uji coba.**

## 14. Prinsip Produk dan Batasan Operasional

1. **Evidence first:** pisahkan data faktual, inferensi AI, dan hipotesis kebutuhan.
2. **Human-in-the-loop:** tidak ada pengiriman outreach tanpa approval yang jelas.
3. **Contacts belong to companies:** setiap kontak harus terhubung ke perusahaan atau diberi status identitas belum pasti; urutan prioritas perlu alasan.
4. **Campaign is the work unit:** perusahaan, kontak, research, draft, dan aktivitas terlihat di konteks Campaign yang sama.
5. **No fabricated leads:** jangan membuat email, nomor, nama orang, atau klaim bisnis dari tebakan AI.
6. **No duplicate outreach:** periksa histori lintas Campaign, kontak, dan kanal sebelum mengirim.
7. **Respect consent and opt-out:** kontak yang menolak harus dapat dihentikan dan tidak muncul kembali dalam antrean.
8. **Source compliance:** penggunaan data mematuhi ketentuan sumber; konten Places API tidak boleh diasumsikan bebas disimpan dan dipakai ulang.
9. **Channel compliance:** WhatsApp bukan pengganti email massal tanpa syarat; penuhi aturan template, izin, dan kebijakan yang berlaku.
10. **Bounded research:** riset AI/agent memiliki batas biaya, langkah, dan waktu; hasil parsial tetap ditampilkan secara jujur.
11. **Privacy:** perhatikan UU Pelindungan Data Pribadi Indonesia serta hukum lain yang relevan, terutama ketika memproses kontak individu; perlu peninjauan hukum sebelum implementasi komersial.

## 15. Kesimpulan dan Arah Pengembangan

### Rekomendasi utama

> **NexLeads sebaiknya diposisikan sebagai platform prospecting B2B yang menjalankan semantic company discovery secara otomatis, menyatukan perusahaan dan kontak dalam Campaign, memakai AI untuk research serta contact prioritization, kemudian menyerahkan keputusan pengiriman kepada sales dan melanjutkan interaksi di Sales Inbox.**

### Arah pengembangan

1. **Fokus sumber awal:** semantic Google/web search untuk perusahaan korporasi/manufaktur; **Google Maps dan PDF pemerintah merupakan alternatif case**, bukan prioritas pembangunan serentak.
2. **Cara kerja AI:** gunakan **hybrid** — workflow terstruktur untuk proses umum, agentic research (Hermes Agent/OpenClaw atau alternatif) ketika perlu; evaluasi berdasarkan kualitas hasil, biaya, dan kendali.
3. **Model AI:** **DeepSeek adalah kandidat utama** untuk analisis dan personalisasi, diuji terlebih dahulu pada data nyata.
4. **Unit pengalaman pengguna:** **Campaign sudah menyertakan perusahaan dan kontak**, dengan hasil research, saran urutan kontak, dan draft pesan.
5. **Strategi outreach:** **email-first untuk B2B korporasi**, WhatsApp ketika masuk akal dan memenuhi kebijakan; pengguna memilih teks dan penerima.
6. **Kelanjutan proses:** Sales Inbox mengelola respons, percakapan, kualifikasi, follow-up, dan penghentian kontak.

### Pertanyaan evaluasi lanjutan

- Apakah prioritas evaluasi adalah **membandingkan akurasi tiga sumber discovery** atau memvalidasi **satu alur B2B end-to-end** terlebih dahulu?
- Seberapa jauh prototipe perlu menunjukkan **pengiriman sungguhan dan balasan**, dibanding simulasi pengiriman dengan status?
- Apa definisi “hasil bagus”: **jumlah prospek, kualitas prospek, kualitas personalisasi**, atau respons positif?
- Bagaimana data sampel akan disiapkan agar perbandingan metode riset adil dan dapat dinilai?

---

## 16. Referensi

Berikut dokumentasi resmi yang relevan untuk mengevaluasi pilihan. Ketersediaan fitur dan kebijakan dapat berubah.

- [Hermes Agent — Tools & Toolsets](https://hermes-agent.nousresearch.com/docs/user-guide/features/tools/): kemampuan web search, ekstraksi, dan browser automation pada agent.
- [OpenClaw — Browser](https://docs.openclaw.ai/tools/browser): browser terkelola dan otomasi browser dalam ekosistem OpenClaw.
- [Firecrawl — Extract](https://docs.firecrawl.dev/features/extract): ekstraksi data terstruktur dari halaman website.
- [Crawl4AI — Documentation](https://docs.crawl4ai.com/): web crawling dan ekstraksi konten untuk sistem AI.
- [Browser Use — Documentation](https://docs.browser-use.com/): navigasi dan otomasi browser berbantuan AI.
- [Docling — Supported Formats](https://docling.org/formats/): ekstraksi konten PDF, tabel, dan OCR.
- [DeepSeek — API Documentation](https://api-docs.deepseek.com/): dokumentasi API kandidat model utama.
- [Google Maps Platform — Places API Policies](https://developers.google.com/maps/documentation/places/web-service/policies): pembatasan penggunaan, penyimpanan, dan atribusi konten Places API.
- [WhatsApp Business — Kebijakan Bisnis](https://business.whatsapp.com/policy/preview?lang=id_ID): syarat pengiriman, template, jendela layanan pelanggan, serta tanggung jawab persetujuan dan data.
- [JDIH BPK — UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022): rujukan regulasi pemrosesan data pribadi di Indonesia.

Dokumen ini berfokus pada **business flow**, sehingga detail skema database, endpoint API, library, dan deployment tidak dibahas di sini.
