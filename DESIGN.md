# DESIGN.md: Raily Store (RailyWeb)

Panduan desain utama untuk **Raily Store**, web katalog penjualan akun premium digital. Semua keputusan visual, tipografi, komponen, responsivitas, dan animasi mengacu pada dokumen ini agar tampilan terasa dirancang khusus sesuai identitas logo dan banner.

---

## 1. Identitas Brand & Design Read

- **Nama Brand**: Raily Store
- **Tagline**: Pusat Akun Premium Murah, Cepat & Bergaransi!
- **Aset Resmi**:
  - Logo: `public/images/raily-logo.jpg`
  - Banner: `public/images/raily-banner.jpg`
- **Bahasa Visual**: **Kawaii Tactile / Sticker-Pop Storefront**
  Terinspirasi langsung dari ilustrasi maskot kelinci pada logo dan banner: latar hangat bernuansa cream, garis tepi plum gelap yang tegas, bayangan offset solid bergaya stiker yang terasa taktil saat ditekan, dan warna pink-berry yang ceria namun tetap rapi dibaca.
- **Mode Tema**: **Light Mode Only**
  Fokus penuh pada kanvas Warm Cream `#FFF5E8` agar selaras dengan karakter ilustrasi logo dan banner.

### Design Read & Three Dials
> Reading this as: Katalog e-commerce akun premium digital untuk pembeli muda dan pengguna harian Indonesia, dalam gaya Kawaii Tactile / Sticker-Pop, dial `ENERGY 3 / RHYTHM 3 / MOTION 3`.

- **Dial: ENERGY 3 / RHYTHM 3 / MOTION 3**
  - **ENERGY 3 (Bold & Expressive)**: Outline plum tegas (`2px` sampai `3px`), solid offset shadow, tipografi display bulat yang kuat, dan warna brand yang hidup.
  - **RHYTHM 3 (Varied Composition)**: Setiap section memiliki komposisi berbeda (asymmetric split hero, interactive catalog hub dengan kartu featured berbeda proporsi, alur order & garansi 2 kolom asimetris, FAQ accordion bersih, footer ringkas).
  - **MOTION 3 (Rich Choreography & Micro-Interactions)**: Tactile press, hover lift/tilt, hero floating & parallax ringan, animated filter tabs, spring cart drawer, dan shimmer terbatas pada aksen garansi, seluruhnya tunduk pada `prefers-reduced-motion: reduce`.

### Lima Pengungkit Visual (Levers)
1. **Satu Fokus Utama per Layar**: Di hero fokusnya adalah headline + CTA ke katalog + maskot; di area katalog fokusnya adalah kartu produk dan harga.
2. **Kontras Hierarki Tegas**: Judul tebal (`Fredoka`), harga menonjol (`tabular-nums`), deskripsi singkat dengan Warm Plum `#7A4454`.
3. **Whitespace Struktural**: Jarak antar section longgar (`py-16` sampai `py-24` di desktop, `py-12` di mobile) agar outline tebal dan warna cerah tetap lega dipandang.
4. **Satu Aksen Terbatas**: **Crown Gold (`#FFD369`)** hanya dipakai di momen kunci (label garansi, paket terlaris/unggulan, highlight mahkota), tidak ditebar di semua elemen.
5. **Identity Motif**: Garis tepi `2px solid #4A1D2B` dipadukan dengan solid offset shadow (`3px 3px 0 #4A1D2B` atau `5px 5px 0 #4A1D2B`) yang memendek saat tombol/kartu ditekan.

---

## 2. Sistem Warna (Ekstraksi Logo & Banner)

Palet dibatasi secara ketat pada **3 warna inti + 1 aksen + neutral hangat** agar tetap konsisten dan lolos WCAG AA.

### Token Warna & Kontras

| Token CSS | Nama | Hex | Peran & Rasio Kontras |
|---|---|---|---|
| `--color-canvas` | Warm Cream | `#FFF5E8` | Latar belakang utama halaman (sesuai latar banner & logo) |
| `--color-surface` | Pure White | `#FFFFFF` | Permukaan kartu produk, modal, drawer keranjang |
| `--color-blush` | Soft Blush | `#FFE2E6` | Latar section sekunder, pill kategori aktif/lembut, highlight area |
| `--color-ink` | Deep Espresso Plum | `#4A1D2B` | Teks utama, outline ilustrasi & komponen, solid shadow (12.97:1 di `#FFF5E8`, 13.98:1 di `#FFFFFF`) |
| `--color-ink-muted` | Warm Plum | `#7A4454` | Teks deskripsi, metadata, label sekunder (7.00:1 di `#FFF5E8`, 7.55:1 di `#FFFFFF`) |
| `--color-brand-pink` | Raily Pink | `#F48A9D` | Warna identitas huruf "Raily", highlight interaktif, badge dengan teks `#4A1D2B` (5.97:1) |
| `--color-cta` | Berry Rose | `#C63D5C` | Tombol aksi utama (CTA) dengan teks `#FFFFFF` (4.97:1, lolos WCAG AA) |
| `--color-cta-hover` | Deep Berry | `#AD2F4C` | State hover untuk tombol CTA utama (6.15:1 dengan teks `#FFFFFF`) |
| `--color-accent-gold` | Crown Gold | `#FFD369` | Aksen tunggal untuk label Garansi, paket unggulan, dan detail mahkota (9.84:1 dengan teks `#4A1D2B`) |

### Warna Semantik (Status Transaksi & Stok)
- **Stok Tersedia / Sukses**: Background `#E6F6EC`, Teks `#165B33`, Border `#165B33`
- **Stok Terbatas / Peringatan**: Background `#FFF3CD`, Teks `#664500`, Border `#664500`
- **Stok Habis / Error**: Background `#FDE8EC`, Teks `#9E1C36`, Border `#9E1C36`

### Mapping Tailwind v4 (`resources/css/app.css`)
```css
@theme {
    --font-display: 'Fredoka', ui-rounded, system-ui, sans-serif;
    --font-sans: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;

    --color-canvas: #FFF5E8;
    --color-surface: #FFFFFF;
    --color-blush: #FFE2E6;
    --color-ink: #4A1D2B;
    --color-ink-muted: #7A4454;
    --color-brand-pink: #F48A9D;
    --color-cta: #C63D5C;
    --color-cta-hover: #AD2F4C;
    --color-accent-gold: #FFD369;
}
```

---

## 3. Tipografi

- **Display & Headings**: `Fredoka` (weight `500`, `600`, `700`)
  Alasan: Bentuk huruf membulat yang ramah dan ekspresif, selaras dengan lettering "Raily" pada logo tanpa mengorbankan keterbacaan.
- **Body, UI & Harga**: `Plus Jakarta Sans` (weight `400`, `500`, `600`, `700`)
  Alasan: Geometris bersih, proporsi huruf Indonesia yang nyaman dibaca di layar kecil, dan mendukung `font-variant-numeric: tabular-nums` untuk daftar harga Rupiah.

### Skala Tipografi (Fluid Responsive)
- **Hero H1**: `clamp(2.25rem, 4.5vw, 3.75rem)`, `line-height: 1.08`, `font-weight: 700`
- **Section H2**: `clamp(1.75rem, 3vw, 2.5rem)`, `line-height: 1.15`, `font-weight: 600`
- **Card Title H3**: `1.125rem` sampai `1.25rem`, `line-height: 1.25`, `font-weight: 600`
- **Body**: `0.9375rem` sampai `1rem`, `line-height: 1.6`
- **Harga Produk**: `1.25rem` sampai `1.5rem`, `font-weight: 700`, `tabular-nums`
- **Caption / Label**: `0.8125rem` (`13px`), `font-weight: 600`

---

## 4. Sistem Komponen (Kawaii Tactile / Sticker-Pop)

### Variasi Border Radius (Sengaja Berbeda per Hirarki)
- **Kartu Produk & Panel Besar**: `rounded-[20px]`
- **Banner / Showcase Container**: `rounded-[24px]`
- **Tombol Utama, Tombol Sekunder & Input**: `rounded-[12px]`
- **Tag Status / Garansi**: `rounded-[8px]`
- **Filter Kategori Chip**: `rounded-full` (khusus chip filter interaktif, tidak diterapkan ke semua komponen)

### Elevation & Sticker Shadow
- **Kartu Default**: `border-2 border-[#4A1D2B]` + `shadow-[4px_4px_0_#4A1D2B]`
- **Kartu Hover**: naik `translate(-2px, -2px)` + `shadow-[6px_6px_0_#4A1D2B]`
- **Tombol Default**: `border-2 border-[#4A1D2B]` + `shadow-[3px_3px_0_#4A1D2B]`
- **Tombol Hover**: `translate(-1px, -1px)` + `shadow-[4px_4px_0_#4A1D2B]`
- **Tombol Active (Ditekan)**: `translate(2px, 2px)` + `shadow-[1px_1px_0_#4A1D2B]`

### Komponen Inti Katalog
1. **Header Sticky**:
   - Kiri: Logo Raily Store (`raily-logo.jpg` dalam frame lingkaran/rounded rapi) + nama brand.
   - Tengah: Link navigasi hanya ke section yang benar-benar ada (`Katalog`, `Cara Order`, `FAQ`).
   - Kanan: Tombol Keranjang dengan counter jumlah item real-time (`min-h-[44px] min-w-[44px]`).
   - Mobile: Menu drawer yang dapat dibuka/tutup dengan klik dan tombol `Escape`.
2. **Kartu Produk Akun Premium (1 Layanan = 1 Kartu)**:
   - Jangan memisahkan setiap durasi menjadi kartu berbeda agar katalog tetap ringkas dan mudah dipindai.
   - **Hierarki Scan 3 Detik (maksimal 4 lapis info)**:
     1. Identitas: Ikon/logo layanan (Netflix, Spotify, Disney+, YouTube, dll.), nama layanan, dan tag status stok (`Ready` / `Habis`) atau tag Garansi (`#FFD369`).
     2. Info singkat 1 baris (contoh: `Sharing & Private · Proses cepat`).
     3. Harga jelas dengan `tabular-nums` (contoh: `Mulai Rp 28.000` atau harga varian terpilih).
     4. Aksi jelas: Pemilih paket cepat atau tombol **Pilih Paket** yang membuka **Product Detail Sheet/Modal**.
   - **Product Detail Sheet (Android) / Modal (PC)**:
     - Di mobile (Android), tap kartu atau tombol **Pilih Paket** membuka *Bottom Sheet* yang nyaman dijangkau jempol.
     - Di desktop (PC), membuka modal bersih di tengah layar (bisa ditutup dengan tombol `Escape` atau klik backdrop).
     - Berisi: pilihan tipe & durasi (`1 Bln Sharing`, `1 Bln Private`, `3 Bln`, `1 Thn`), harga yang langsung ter-update live, rincian aturan garansi, serta dua tombol aksi: **Tambah ke Keranjang** (Primary CTA `#C63D5C`) dan **Beli via WA** (Secondary dengan format pesan WA otomatis terisi).
3. **Navigasi Banyak Kategori & Pencarian Pintar**:
   - **Mobile (Android)**:
     - **Sticky Search + Horizontal Scrollable Category Pills** tepat di bawah header, mudah digeser dengan jempol.
     - **Tombol "Semua Kategori" (Bottom Sheet)**: Membuka daftar seluruh kategori dalam grid 2 kolom beserta jumlah produk tiap kategori ketika kategori berjumlah banyak (6+).
     - **Floating Cart Bar di Bawah Layar**: Muncul otomatis saat keranjang terisi (`2 item · Rp 55.000 · Lihat Keranjang`) agar mudah ditekan tanpa scroll ke atas.
   - **Desktop (PC)**:
     - **Sticky Left Sidebar Kategori** + Grid Produk di kanan: Menampilkan seluruh kategori sekaligus lengkap dengan badge jumlah produk (contoh: `Streaming (6)`, `Musik (3)`, `Desain & Editing (4)`).
     - **Live Search + Shortcut Keyboard**: Menyaring produk secara instan (termasuk lewat `tags/keywords` seperti `"nonton"`, `"film"`, `"lagu"`, `"edit"`, `"ai"`), dilengkapi toggle `Ready Stock` dan pengurutan (`Rekomendasi`, `Harga Termurah`, `Nama A-Z`).
4. **Slide-Over Cart Drawer & Checkout Web**:
   - Menampilkan daftar item, tombol `+` / `-` jumlah, hapus item, total harga otomatis.
   - Dua opsi penyelesaian pesanan di dalam drawer:
     - **Checkout di Web**: form ringkas (Nama, Nomor WhatsApp, Catatan/Email akun jika dibutuhkan, pilih metode pembayaran) dengan validasi jelas dan halaman/modal konfirmasi pesanan.
     - **Kirim Pesanan ke WhatsApp**: merangkum seluruh isi keranjang ke satu pesan WA siap kirim.
5. **State Wajib (Empty, Loading, Error)**:
   - **Empty State**: Ketika hasil pencarian/filter kosong atau keranjang masih kosong, tampilkan pesan ramah + tombol aksi nyata (contoh: "Reset Filter" atau "Lihat Katalog").
   - **Loading State**: Skeleton kartu dengan border `#4A1D2B/20` dan pulse lembut di atas surface putih.
   - **Error State**: Kotak peringatan dengan kontras jelas dan tombol "Coba Lagi".

---

## 5. Struktur Halaman & Responsivitas

Seluruh layout dibangun **mobile-first** tanpa horizontal overflow di layar `360px` ke atas. Semua elemen interaktif memiliki tap target minimal `44px x 44px`.

### Urutan Section (RHYTHM 3)
1. **Header Navigasi Ringkas** (sticky, backdrop solid `#FFF5E8/95` + border bawah `2px solid #4A1D2B`).
2. **Asymmetric Split Hero**:
   - Kolom kiri: Headline spesifik ("Akun Premium Resmi, Harga Hemat, Proses Cepat"), subjudul singkat, CTA utama ("Lihat Katalog Akun") + CTA sekunder ("Cek Cara Order"), dan input pencarian cepat produk.
   - Kolom kanan: Frame showcase menampilkan artwork banner/maskot Raily Store (`fetchpriority="high"`, dimensi eksplisit) dengan badge layanan melayang yang bergerak halus.
3. **Katalog Produk Interaktif (Android-First & Desktop Sidebar)**:
   - **Mobile (`< 1024px`)**: Sticky search bar + chip kategori geser horizontal + tombol "Semua Kategori" (Bottom Sheet) + toggle `Ready Stock` + grid produk `1 kolom` (atau `2 kolom` pada tablet `md:`) + Floating Cart Bar di bagian bawah saat keranjang terisi.
   - **Desktop (`>= 1024px`)**: Layout 2 kolom (`Sidebar Kategori Sticky` di kiri selebar `240px` sampai `260px` dengan jumlah produk per kategori + `Area Katalog` di kanan berisi search bar, sort, toggle `Ready Stock`, dan grid produk `2` sampai `3 kolom`).
   - Kartu unggulan (Featured) memiliki aksen border/tag Crown Gold `#FFD369` agar hierarki visual terasa hidup.
4. **Alur Order & Jaminan Garansi** (Layout 2 kolom asimetris):
   - Kolom kiri: Ringkasan opsi order (Checkout di Web vs Order Cepat via WA) yang jelas dan konkret.
   - Kolom kanan: Kartu "Aturan Garansi Raily Store" dengan aksen Crown Gold `#FFD369` (poin nyata tentang durasi garansi dan cara klaim).
5. **FAQ Pembeli Akun Premium** (Accordion interaktif):
   - Hanya pertanyaan nyata yang relevan bagi pembeli akun premium (perbedaan Sharing vs Private, estimasi pengiriman akun, cara klaim garansi, keamanan akun).
6. **Footer Ringkas**:
   - Logo Raily Store, jam operasional (menggunakan data nyata dari pemilik toko atau placeholder jujur `[JAM OPERASIONAL]`), kontak WhatsApp resmi, dan navigasi cepat ke section halaman.

---

## 6. Animasi, Micro-Interaction & Efek Visual

Library yang direkomendasikan: **`motion`** (`framer-motion`) + transisi CSS berbasis GPU (`transform`, `opacity`).

| Efek | Penerapan | Spesifikasi & Tujuan UX |
|---|---|---|
| **Tactile Press** | Semua tombol & chip filter | Hover naik `-1px`/`-2px` + shadow melebar; Active turun `+2px` + shadow memipih (`120ms ease-out`). Memberi sensasi tombol fisik/stiker. |
| **Card Lift & Subtle Tilt** | Kartu produk (desktop pointer) | Lift `-4px` + tilt 3D ringan maksimal `3deg` mengikuti kursor dengan spring lembut (`stiffness: 260, damping: 20`). |
| **Hero Parallax & Gentle Float** | Maskot & badge ikon aplikasi di Hero | Gerak melayang pelan (`y: [-6px, 6px]`, durasi 4s) dan parallax scroll ringan. Otomatis berhenti pada `prefers-reduced-motion: reduce`. |
| **Animated Filter Pill** | Tab kategori katalog | Indikator aktif berpindah mulus antar tab menggunakan shared `layoutId` spring transition. |
| **Staggered Catalog Entrance** | Grid produk saat masuk viewport / ganti filter | Kartu muncul berurutan (`staggerChildren: 0.05`, `y: 16 -> 0`, `opacity: 0 -> 1`, sekali saja `once: true`). |
| **Cart Pop & Spring Drawer** | Tambah ke keranjang & panel keranjang | Counter keranjang memantul singkat saat item bertambah; drawer meluncur masuk dengan spring (`stiffness: 320, damping: 30`) dan bisa ditutup via `Escape`. |
| **Crown Gold Shimmer** | Hanya pada tag Garansi / tombol CTA utama saat hover | Kilau diagonal halus 1 kali saat hover agar terasa spesial tanpa menjadi glow berlebihan. |

### Aturan Aksesibilitas & Performa Gerak
- Wajib mematikan/menyederhanakan animasi non-esensial saat `@media (prefers-reduced-motion: reduce)`.
- Hanya menganimasikan properti composited (`transform`, `opacity`), tidak menganimasikan `width`, `height`, `top`, `left`.
- Semua elemen fokus keyboard wajib memiliki ring fokus kontras tinggi (`outline: 3px solid #C63D5C; outline-offset: 2px`).
- Seluruh elemen interaktif memakai `cursor: pointer` (dan `cursor: not-allowed` untuk state disabled).

---

## 7. Standar Kejujuran Konten & Aset

- **Tanpa Statistik Palsu**: Tidak menampilkan angka fiktif seperti "10.000+ Pelanggan" atau "99.9% Uptime". Jika nanti ada data nyata dari database transaksi, baru ditampilkan.
- **Tanpa Testimoni Fiktif**: Tidak membuat review dengan nama/avatar buatan AI.
- **Tanpa Em Dash**: Gunakan koma, titik, titik dua, atau tanda kurung untuk seluruh teks UI.
- **Placeholder Jujur**: Data toko yang belum diisi pemilik (nomor WhatsApp resmi, jam operasional, katalog harga final) ditandai secara eksplisit dan mudah diubah lewat konfigurasi atau database Laravel.
