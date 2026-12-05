export const STORE_CONFIG = {
    name: 'Raily Store',
    tagline: 'Pusat Akun Premium Murah, Cepat & Bergaransi!',
    // Ganti dengan nomor WhatsApp resmi Raily Store (format internasional tanpa +, contoh: 6281234567890)
    whatsappNumber: '6281200000000',
    whatsappDisplay: '[NOMOR WHATSAPP RESMI]',
    operatingHours: 'Setiap hari, 08.00 - 22.00 WIB',
};

export const CATEGORIES = [
    { id: 'all', label: 'Semua Produk' },
    { id: 'streaming', label: 'Streaming' },
    { id: 'musik', label: 'Musik' },
    { id: 'desain', label: 'Desain & Editing' },
    { id: 'ai', label: 'AI & Produktivitas' },
    { id: 'bacaan', label: 'Hiburan & Bacaan' },
];

export const PRODUCTS = [
    {
        id: 'netflix-premium',
        name: 'Netflix Premium UHD 4K',
        category: 'streaming',
        shortInfo: '4K UHD · Profil PIN · Garansi penuh',
        description:
            'Nikmati tontonan film dan serial Netflix resolusi hingga 4K Ultra HD tanpa iklan. Tersedia paket Sharing 1 Profile 1 User (pakai PIN pribadi) maupun Private Account untuk satu keluarga.',
        features: [
            'Resolusi hingga 4K Ultra HD + HDR',
            'Bisa dipakai di HP, Laptop, dan Smart TV',
            'Profil terkunci PIN khusus untuk paket Sharing',
            'Full garansi selama masa aktif paket',
        ],
        warranty: 'Full Garansi',
        keywords: ['netflix', 'film', 'nonton', 'drakor', 'series', 'bioskop', '4k'],
        inStock: true,
        featured: true,
        monogram: 'N',
        logo: '/images/logos/netflix.svg',
        emblemBg: '#18181B',
        emblemColor: '#E50914',
        variants: [
            { id: 'nf-1m-share', label: '1 Bulan (Sharing)', duration: '1 Bulan', type: 'Sharing 1P1U', price: 28000, note: '1 profil khusus + PIN, 1 perangkat aktif' },
            { id: 'nf-2m-share', label: '2 Bulan (Sharing)', duration: '2 Bulan', type: 'Sharing 1P1U', price: 54000, note: 'Lebih hemat untuk langganan 2 bulan' },
            { id: 'nf-3m-share', label: '3 Bulan (Sharing)', duration: '3 Bulan', type: 'Sharing 1P1U', price: 79000, note: 'Paling hemat, perpanjangan aman' },
            { id: 'nf-1m-priv', label: '1 Bulan (Private)', duration: '1 Bulan', type: 'Private', price: 115000, note: 'Akun utuh 5 profil, bebas atur sendiri' },
        ],
    },
    {
        id: 'spotify-premium',
        name: 'Spotify Premium Individual',
        category: 'musik',
        shortInfo: 'Bebas iklan · Download offline · Akun pribadi',
        description:
            'Dengarkan jutaan lagu dan podcast tanpa iklan dengan kualitas audio tinggi. Bisa menggunakan akun Spotify kamu sendiri (via invite/upgrade) atau akun baru dari Raily Store.',
        features: [
            'Bebas iklan dan bebas skip lagu',
            'Bisa download playlist untuk mode offline',
            'Playlist lama tetap aman jika pakai akun sendiri',
            'Garansi penuh anti-back to free',
        ],
        warranty: 'Full Garansi',
        keywords: ['spotify', 'musik', 'lagu', 'audio', 'podcast', 'music'],
        inStock: true,
        featured: true,
        monogram: 'SP',
        logo: '/images/logos/spotify.svg',
        emblemBg: '#191414',
        emblemColor: '#1DB954',
        variants: [
            { id: 'sp-1m', label: '1 Bulan', duration: '1 Bulan', type: 'Individual', price: 18000, note: 'Proses cepat via invite / akun baru' },
            { id: 'sp-2m', label: '2 Bulan', duration: '2 Bulan', type: 'Individual', price: 34000, note: 'Langganan 2 bulan tanpa putus' },
            { id: 'sp-3m', label: '3 Bulan', duration: '3 Bulan', type: 'Individual', price: 49000, note: 'Pilihan favorit untuk pemakaian rutin' },
        ],
    },
    {
        id: 'disney-plus',
        name: 'Disney+ Hotstar Premium',
        category: 'streaming',
        shortInfo: 'Marvel, Pixar, Drakor · Login OTP cepat',
        description:
            'Akses katalog lengkap Disney, Pixar, Marvel, Star Wars, National Geographic, serta drama Korea dan film lokal eksklusif dengan kualitas gambar tajam.',
        features: [
            'Kualitas video hingga Full HD / 4K',
            'Subtitle Bahasa Indonesia lengkap',
            'Bisa diakses lewat aplikasi HP, browser, dan TV',
            'Garansi bantu login dan klaim cepat',
        ],
        warranty: 'Full Garansi',
        keywords: ['disney', 'hotstar', 'marvel', 'pixar', 'film', 'nonton', 'kartun'],
        inStock: true,
        featured: false,
        monogram: 'D+',
        logo: '/images/logos/disney-plus.svg',
        emblemBg: '#FFFFFF',
        emblemColor: '#01147C',
        variants: [
            { id: 'dp-1m-share', label: '1 Bulan (Sharing)', duration: '1 Bulan', type: 'Sharing', price: 22000, note: '1 perangkat aktif, login dibantu admin' },
            { id: 'dp-3m-share', label: '3 Bulan (Sharing)', duration: '3 Bulan', type: 'Sharing', price: 60000, note: 'Hemat untuk maraton series 3 bulan' },
            { id: 'dp-1m-priv', label: '1 Bulan (Private)', duration: '1 Bulan', type: 'Private', price: 58000, note: 'Akses penuh tanpa antre limit layar' },
        ],
    },
    {
        id: 'youtube-premium',
        name: 'YouTube Premium + YT Music',
        category: 'streaming',
        shortInfo: 'Tanpa iklan · Background play · + YT Music',
        description:
            'Nonton video YouTube tanpa jeda iklan, putar video di latar belakang saat layar terkunci, dan sudah termasuk akses penuh YouTube Music Premium.',
        features: [
            'Bebas iklan di semua perangkat',
            'Bisa putar di background & download video',
            'Sudah termasuk YouTube Music Premium',
            'Upgrade langsung di email Gmail kamu',
        ],
        warranty: 'Full Garansi',
        keywords: ['youtube', 'yt', 'video', 'musik', 'nonton', 'tanpa iklan'],
        inStock: true,
        featured: true,
        monogram: 'YT',
        logo: '/images/logos/youtube.svg',
        emblemBg: '#E60000',
        emblemColor: '#FFFFFF',
        variants: [
            { id: 'yt-1m', label: '1 Bulan (Famplan)', duration: '1 Bulan', type: 'Invite Email', price: 12000, note: 'Cukup kirim alamat email Gmail kamu' },
            { id: 'yt-2m', label: '2 Bulan (Famplan)', duration: '2 Bulan', type: 'Invite Email', price: 22000, note: 'Perpanjangan rapi selama 2 bulan' },
            { id: 'yt-3m', label: '3 Bulan (Individual)', duration: '3 Bulan', type: 'Akun Baru', price: 35000, note: 'Akun individual siap pakai 3 bulan' },
        ],
    },
    {
        id: 'canva-pro',
        name: 'Canva Pro Team / Designer',
        category: 'desain',
        shortInfo: 'Semua template Pro · Hapus background · Brand Kit',
        description:
            'Buka seluruh elemen premium, font Pro, Magic Resize, dan fitur hapus latar belakang otomatis di Canva. Upgrade langsung ke akun Canva pribadimu via link invite.',
        features: [
            'Akses jutaan template, foto, dan font Pro',
            'Background Remover & Magic Studio',
            'Desain tetap bersifat pribadi di akun kamu',
            'Garansi aktif penuh sesuai durasi pilihan',
        ],
        warranty: 'Full Garansi',
        keywords: ['canva', 'desain', 'design', 'poster', 'presentasi', 'tugas', 'edit'],
        inStock: true,
        featured: false,
        monogram: 'Cv',
        emblemBg: '#00C4CC',
        emblemColor: '#1B1F3B',
        variants: [
            { id: 'cv-1m', label: '1 Bulan', duration: '1 Bulan', type: 'Invite Email', price: 10000, note: 'Langsung aktif di email Canva kamu' },
            { id: 'cv-3m', label: '3 Bulan', duration: '3 Bulan', type: 'Invite Email', price: 24000, note: 'Cocok untuk kebutuhan kuliah & konten' },
            { id: 'cv-6m', label: '6 Bulan', duration: '6 Bulan', type: 'Invite Email', price: 42000, note: 'Harga hemat untuk setengah tahun' },
            { id: 'cv-12m', label: '1 Tahun', duration: '1 Tahun', type: 'Invite Email', price: 75000, note: 'Best value untuk kreator aktif' },
        ],
    },
    {
        id: 'capcut-pro',
        name: 'CapCut Pro Video Editor',
        category: 'desain',
        shortInfo: 'Efek Pro · Auto Caption · Tanpa watermark',
        description:
            'Edit video TikTok, Reels, dan YouTube Shorts lebih cepat dengan efek transisi Pro, Auto Captions, AI Remove Background, dan export resolusi tinggi tanpa watermark.',
        features: [
            'Semua efek, transisi, dan filter Pro terbuka',
            'Auto Caption Bahasa Indonesia & Inggris',
            'Bisa dipakai di Android, iOS, dan PC',
            'Garansi ganti akun jika terjadi kendala',
        ],
        warranty: 'Full Garansi',
        keywords: ['capcut', 'edit video', 'reels', 'tiktok', 'editing', 'konten'],
        inStock: true,
        featured: false,
        monogram: 'CC',
        emblemBg: '#1C1C22',
        emblemColor: '#FFFFFF',
        variants: [
            { id: 'cc-1m-share', label: '1 Bulan (Sharing)', duration: '1 Bulan', type: 'Sharing', price: 20000, note: 'Akun siap pakai di HP atau PC' },
            { id: 'cc-2m-share', label: '2 Bulan (Sharing)', duration: '2 Bulan', type: 'Sharing', price: 38000, note: 'Hemat untuk jadwal konten 2 bulan' },
            { id: 'cc-1m-priv', label: '1 Bulan (Private)', duration: '1 Bulan', type: 'Private', price: 65000, note: 'Akun eksklusif 1 pengguna, cloud lega' },
        ],
    },
    {
        id: 'chatgpt-plus',
        name: 'ChatGPT Plus',
        category: 'ai',
        shortInfo: 'Model terbaru · Analisis file · Respon cepat',
        description:
            'Tingkatkan produktivitas belajar, coding, riset, dan penulisan dengan akses model GPT terbaru, unggah dokumen/gambar, serta limit pesan lebih tinggi.',
        features: [
            'Akses model terbaru & analisis data/file',
            'Generasi gambar dan bantuan coding lebih cepat',
            'Prioritas akses saat jam sibuk',
            'Garansi penuh sesuai durasi langganan',
        ],
        warranty: 'Full Garansi',
        keywords: ['chatgpt', 'ai', 'openai', 'coding', 'tugas', 'skripsi', 'nulis'],
        inStock: true,
        featured: false,
        monogram: 'AI',
        logo: '/images/logos/chatgpt.svg',
        emblemBg: '#74AA9C',
        emblemColor: '#FFFFFF',
        variants: [
            { id: 'gpt-1m-share', label: '1 Bulan (Sharing)', duration: '1 Bulan', type: 'Sharing', price: 45000, note: 'Sharing terbatas agar tetap lancar' },
            { id: 'gpt-2m-share', label: '2 Bulan (Sharing)', duration: '2 Bulan', type: 'Sharing', price: 85000, note: 'Langganan 2 bulan lebih hemat' },
            { id: 'gpt-1m-priv', label: '1 Bulan (Private)', duration: '1 Bulan', type: 'Private', price: 285000, note: 'Akun pribadi penuh tanpa berbagi limit' },
        ],
    },
    {
        id: 'viu-premium',
        name: 'Viu Premium Anti Limit',
        category: 'streaming',
        shortInfo: 'Drakor terbaru · Tanpa iklan · Download HD',
        description:
            'Tonton drama Korea, variety show, dan anime favorit dengan subtitle Indonesia cepat tanpa iklan dan tanpa batas perangkat.',
        features: [
            'Episode terbaru tayang lebih cepat',
            'Bebas iklan dan bisa download HD',
            'Anti-limit untuk pemakaian harian',
            'Garansi aktif selama masa berlangganan',
        ],
        warranty: 'Full Garansi',
        keywords: ['viu', 'drakor', 'korea', 'anime', 'nonton', 'film'],
        inStock: true,
        featured: false,
        monogram: 'Viu',
        logo: '/images/logos/viu.svg',
        emblemBg: '#1F1C18',
        emblemColor: '#F5B919',
        variants: [
            { id: 'viu-1m', label: '1 Bulan', duration: '1 Bulan', type: 'Private', price: 12000, note: 'Akun private siap pakai' },
            { id: 'viu-3m', label: '3 Bulan', duration: '3 Bulan', type: 'Private', price: 29000, note: 'Hemat untuk 3 bulan nonton' },
            { id: 'viu-6m', label: '6 Bulan', duration: '6 Bulan', type: 'Private', price: 48000, note: 'Setengah tahun bebas iklan' },
        ],
    },
    {
        id: 'apple-music',
        name: 'Apple Music Individual',
        category: 'musik',
        shortInfo: 'Lossless Audio · Spatial Audio · Lirik live',
        description:
            'Nikmati kualitas suara Lossless dan Dolby Atmos di iPhone, iPad, Mac, maupun Android dengan katalog jutaan lagu bebas iklan.',
        features: [
            'Dukungan Lossless & Spatial Audio',
            'Lirik sinkron real-time',
            'Bisa download lagu untuk didengar offline',
            'Garansi penuh sesuai durasi',
        ],
        warranty: 'Full Garansi',
        keywords: ['apple music', 'musik', 'lagu', 'lossless', 'audio', 'iphone'],
        inStock: false,
        featured: false,
        monogram: 'AM',
        logo: '/images/logos/apple-music.svg',
        emblemBg: '#FA243C',
        emblemColor: '#FFFFFF',
        variants: [
            { id: 'am-1m', label: '1 Bulan', duration: '1 Bulan', type: 'Individual', price: 20000, note: 'Stok sedang diisi ulang' },
            { id: 'am-3m', label: '3 Bulan', duration: '3 Bulan', type: 'Individual', price: 55000, note: 'Stok sedang diisi ulang' },
        ],
    },
    {
        id: 'wattpad-plus',
        name: 'Scribd / Everand Premium',
        category: 'bacaan',
        shortInfo: 'E-book · Audiobook · Dokumen riset',
        description:
            'Akses jutaan dokumen, jurnal, e-book, dan audiobook untuk kebutuhan kuliah, kerja, maupun bacaan santai tanpa batas unduhan.',
        features: [
            'Download dokumen & PDF tanpa syarat upload',
            'Akses ribuan e-book dan audiobook',
            'Bisa dipakai di browser dan aplikasi HP',
            'Full garansi selama masa aktif',
        ],
        warranty: 'Full Garansi',
        keywords: ['scribd', 'everand', 'buku', 'ebook', 'pdf', 'dokumen', 'kuliah', 'baca'],
        inStock: true,
        featured: false,
        monogram: 'Sc',
        emblemBg: '#1E7B85',
        emblemColor: '#FFFFFF',
        variants: [
            { id: 'sc-1m', label: '1 Bulan', duration: '1 Bulan', type: 'Private', price: 15000, note: 'Akun private siap login' },
            { id: 'sc-2m', label: '2 Bulan', duration: '2 Bulan', type: 'Private', price: 27000, note: 'Cocok untuk periode ujian / tugas akhir' },
            { id: 'sc-3m', label: '3 Bulan', duration: '3 Bulan', type: 'Private', price: 38000, note: 'Hemat 3 bulan penuh' },
        ],
    },
];

export const FAQ_ITEMS = [
    {
        question: 'Apa bedanya akun Sharing dan Private?',
        answer:
            'Akun Sharing dipakai bersama beberapa pembeli lain dengan profil terpisah (misalnya 1 profil 1 user + PIN di Netflix), sehingga harganya jauh lebih hemat. Akun Private adalah akun utuh yang sepenuhnya hanya untuk kamu sendiri, bebas atur profil dan perangkat sesuai batas resmi layanan.',
    },
    {
        question: 'Berapa lama proses pengiriman akun setelah pembayaran?',
        answer:
            'Pada jam operasional (08.00 - 22.00 WIB), pesanan diproses dalam 5 sampai 15 menit setelah konfirmasi pembayaran diterima. Jika sedang antre ramai, admin akan mengabari estimasi waktu secara langsung via WhatsApp.',
    },
    {
        question: 'Bagaimana cara klaim garansi jika akun bermasalah?',
        answer:
            'Cukup kirim bukti pembelian dan screenshot kendala ke WhatsApp admin Raily Store. Selama kendala bukan disebabkan pelanggaran aturan pakai (seperti mengganti password atau membagikan akun ke orang lain pada paket Sharing), kami akan bantu perbaiki atau ganti akun baru sesuai sisa durasi.',
    },
    {
        question: 'Bagaimana cara pesan beberapa aplikasi sekaligus?',
        answer:
            'Kamu bisa klik "+ Keranjang" di setiap produk dan durasi yang diinginkan, lalu buka Keranjang dan tekan "Kirim Pesanan ke WhatsApp". Semua daftar produk, durasi, dan total harganya akan otomatis tertulis rapi di chat WhatsApp admin.',
    },
];

export function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export function buildWhatsAppUrl(message, phoneNumber = STORE_CONFIG.whatsappNumber) {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${phoneNumber}?text=${encoded}`;
}
