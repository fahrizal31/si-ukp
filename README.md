# SI-UKP & Brankas ASN (Frontend)

Portal layanan **Usul Kenaikan Pangkat (SI-UKP)** dan **Brankas Dokumen Digital ASN** berbasis web. Repositori ini adalah kode sumber frontend (`si-ukp-frontend` v2.1.0) yang dibangun menggunakan Next.js App Router, Tailwind CSS v4, dan React 19 dengan fokus pada kejelasan alur pengajuan berjenjang (**Pegawai → Admin Umpeg OPD → Superadmin BKPSDM / SIASN**).

Saat ini aplikasi berjalan dalam **mode demo mandiri (client-side state + mock data)** agar mudah diuji, dikembangkan, dan didemokan di Vercel sebelum terhubung penuh ke API backend.

---

## Teknologi Utama

- **Framework**: Next.js `^15.5.6` (App Router, `src/`)
- **UI Library**: React `^19.1.0`, Lucide React (`lucide-react`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), font `DM Sans` (`next/font/google`)
- **Bahasa**: TypeScript `^5.9.3` (`strict`)

---

## Persiapan & Menjalankan Secara Lokal

### 1. Prasyarat
- **Node.js** versi 20 LTS atau lebih baru
- **npm** (bawaan Node.js)
- **Git**

### 2. Instalasi
```bash
git clone https://github.com/fahrizal31/si-ukp.git
cd si-ukp
npm install
```

### 3. Konfigurasi Environment
Salin berkas contoh environment menjadi `.env.local`:
```bash
cp .env.example .env.local
```
> **Catatan Windows PowerShell:** gunakan `Copy-Item .env.example .env.local`.

Variabel yang tersedia:
| Variabel | Default | Keterangan |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Alamat dasar API backend saat integrasi backend diaktifkan di `src/lib/api.ts`. |

### 4. Jalankan Mode Pengembangan
```bash
npm run dev
```
Buka browser pada [http://localhost:3000](http://localhost:3000).

### 5. Pemeriksaan Tipe & Build Produksi
Selalu jalankan pemeriksaan ini sebelum melakukan *commit* atau *push*:
```bash
npx tsc --noEmit
npm run build
```

---

## Alur Peran (RBAC) & Akun Demo

Untuk berganti peran selama pengembangan atau pengujian, klik tombol **Keluar** pada rail navigasi kiri, lalu pilih salah satu kartu peran pada halaman `/login`:

| Peran Demo | NIP | Rute Awal | Fokus Layanan |
| :--- | :--- | :--- | :--- |
| **Pegawai PNS** | `199004122015032001` | `/dashboard` | Brankas ASN (PNS), Usul Kenaikan Pangkat, Perbaikan Berkas (BTS), Profil |
| **Pegawai PPPK** | `199608142024021003` | `/dashboard` | Brankas Dokumen khusus PPPK (SK, Kontrak Kerja, KGB, SKP Tahunan) & Profil |
| **Admin Umpeg OPD** | `198506102011012008` | `/umpeg` | Pemeriksaan usulan pegawai khusus OPD sendiri & penerbitan Surat Pengantar |
| **Superadmin BKPSDM** | `199001012020011001` | `/bkpsdm` | Antrean lintas OPD (dikelompokkan per OPD), proses SIASN, & pengaturan sistem (`/admin`) |

> Modul **Bendahara Gaji OPD** (`/keuangan`) saat ini disiapkan sebagai pratinjau tugas pasca-SK terbit untuk tahap pengembangan berikutnya.

---

## Struktur Proyek (`src/`)

```text
src/
├── app/
│   ├── layout.tsx          # Root layout & font DM Sans
│   ├── globals.css         # Token warna kanvas (#f1f1f3, #232327, #f7d530) & utilitas bento
│   ├── page.tsx            # Redirect awal ke /dashboard atau /login
│   ├── login/page.tsx      # Halaman masuk + pilihan peran + diagram alur pengajuan
│   ├── dashboard/page.tsx  # Beranda bento: 4 KPI, progres 6 tahap, gauge, profil, dokumen, antrean
│   ├── vault/page.tsx      # Brankas Dokumen dinamis (PNS vs PPPK), panel Referensi Standar, & pratinjau
│   ├── kp/page.tsx         # Usul Kenaikan Pangkat, cek syarat otomatis, pemilih berkas Brankas, & BTS
│   ├── umpeg/page.tsx      # Ruang kerja verifikasi OPD & pembuatan Surat Pengantar
│   ├── bkpsdm/page.tsx     # Antrean lintas OPD untuk verifikator BKPSDM & Superadmin
│   ├── admin/page.tsx      # Pengaturan periode KP, master aturan, dan log audit
│   ├── onboarding/page.tsx # Profil pegawai, ubah kontak, dan kata sandi
│   ├── keuangan/page.tsx   # Pratinjau modul Bendahara Gaji OPD
│   └── api/health/route.ts # Endpoint healthcheck sederhana
├── components/
│   ├── AppShell.tsx        # Rail navigasi ikon vertikal 64px, search global, notifikasi, & dialog alur
│   ├── PageHeaderBar.tsx   # Header tunggal halaman (judul, subjudul, tab filter, aksi)
│   ├── ProposalIntentSummaryCard.tsx # Ringkasan maksud usulan & kelengkapan berkas untuk pemeriksa
│   ├── PdfPreviewMock.tsx  # Simulasi pratinjau berkas PDF di modal
│   ├── RbacGuard.tsx       # Penjaga hak akses halaman per role
│   ├── RoleFlowchart.tsx   # Diagram alur pengajuan per peran
│   └── ToastRegion.tsx     # Notifikasi toast aksesibel
└── lib/
    ├── api.ts              # Definisi tipe sesi pegawai & konstanta API_BASE
    ├── demo-session.tsx    # State global sesi, dokumen Brankas, usulan KP, surat pengantar, & notifikasi
    ├── mock-data.ts        # Data demo, master golongan/eselon/pendidikan, & fungsi format
    ├── vault-legal-catalog.ts # Katalog standar dokumen PNS (17 golongan) & PPPK + analisis kelayakan KP
    └── view-transition.ts  # Helper transisi antartampilan yang aman untuk prefers-reduced-motion
```

---

## Panduan Kolaborasi Pengembang

### Alur Git & Pull Request
1. **Selalu tarik perubahan terbaru dari `main`** sebelum membuat cabang baru:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/nama-fitur
   ```
2. Gunakan prefiks cabang yang jelas:
   - `feat/...` untuk fitur baru (mis. `feat/integrasi-api-vault`)
   - `fix/...` untuk perbaikan bug (mis. `fix/filter-skp-tahunan`)
   - `ui/...` untuk penyelarasan desain
3. Gunakan pesan commit yang deskriptif, misalnya:
   - `feat(kp): sambungkan endpoint kirim usulan ke backend`
   - `fix(vault): perbaiki filter golongan pada kategori pangkat`
4. Pastikan sebelum melakukan `git push`:
   - `npx tsc --noEmit` lulus tanpa galat.
   - `npm run build` selesai dengan exit code `0`.
   - Tidak ada kredensial atau berkas `.env.local` yang ikut di-*commit*.

### Konvensi UI & Aksesibilitas
- **Palet Kanvas Utama**:
  - Latar kanvas: `#f1f1f3`
  - Permukaan kartu (`rounded-[20px]`): `#ffffff`
  - Teks utama / tombol primer: `#232327` / `#27272b`
  - Aksen sorotan: `#f7d530` (kuning) dan `#fbe57a`
  - Status tunggu: `#fff3b8` (`#6b4a00`), status perbaikan: `#fbdcd5` (`#8a2413` / `#c8503a`)
- **Kontrol & Tombol**: Tinggi sentuh minimal `44px` (`.bento-btn`, `rounded-[12px]`), pastikan navigasi keyboard (`:focus-visible`) dan `aria-label` tetap terjaga.
- **Hindari Duplikasi Header**: Pencarian global berada di kanan header melalui `AppShell` + `PageHeaderBar`; jangan menambahkan bilah pencarian kedua di isi halaman jika tidak diperlukan.

---

## Deployment ke Vercel

`next.config.ts` otomatis menyesuaikan output (`standalone` untuk Docker dan mode standar Next.js saat `process.env.VERCEL` aktif):
1. Hubungkan repositori `fahrizal31/si-ukp` ke project Vercel.
2. Root directory biarkan default (`/` karena repositori ini berisi folder frontend langsung).
3. Tambahkan environment variable `NEXT_PUBLIC_API_URL` di pengaturan Vercel jika backend sudah siap digunakan.
