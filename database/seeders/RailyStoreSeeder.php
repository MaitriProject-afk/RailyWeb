<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Database\Seeder;

class RailyStoreSeeder extends Seeder
{
    public function run(): void
    {
        User::where('email', 'admin@railystore.web.id')->delete();

        User::updateOrCreate(
            ['email' => 'railystore02@gmail.com'],
            [
                'name' => 'Admin Raily Store',
                'password' => 'Kontolbabi123',
                'is_admin' => true,
            ],
        );

        StoreSetting::setMany(StoreSetting::defaults());

        $categoriesData = [
            ['slug' => 'streaming', 'name' => 'Streaming', 'sort_order' => 1],
            ['slug' => 'musik', 'name' => 'Musik', 'sort_order' => 2],
            ['slug' => 'desain', 'name' => 'Desain & Editing', 'sort_order' => 3],
            ['slug' => 'ai', 'name' => 'AI & Produktivitas', 'sort_order' => 4],
            ['slug' => 'bacaan', 'name' => 'Hiburan & Bacaan', 'sort_order' => 5],
        ];

        $categoryIds = [];
        foreach ($categoriesData as $cat) {
            $model = Category::updateOrCreate(['slug' => $cat['slug']], $cat);
            $categoryIds[$cat['slug']] = $model->id;
        }

        $productsData = [
            [
                'slug' => 'netflix-premium',
                'category' => 'streaming',
                'name' => 'Netflix Premium UHD 4K',
                'short_info' => '4K UHD · Profil PIN · Garansi penuh',
                'description' => 'Nikmati tontonan film dan serial Netflix resolusi hingga 4K Ultra HD tanpa iklan. Tersedia paket Sharing 1 Profile 1 User (pakai PIN pribadi) maupun Private Account untuk satu keluarga.',
                'features' => [
                    'Resolusi hingga 4K Ultra HD + HDR',
                    'Bisa dipakai di HP, Laptop, dan Smart TV',
                    'Profil terkunci PIN khusus untuk paket Sharing',
                    'Full garansi selama masa aktif paket',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['netflix', 'film', 'nonton', 'drakor', 'series', 'bioskop', '4k'],
                'in_stock' => true,
                'featured' => true,
                'monogram' => 'N',
                'logo_path' => '/images/logos/netflix.svg',
                'emblem_bg' => '#18181B',
                'emblem_color' => '#E50914',
                'sort_order' => 1,
                'variants' => [
                    ['label' => '1 Bulan (Sharing)', 'duration' => '1 Bulan', 'type' => 'Sharing 1P1U', 'price' => 28000, 'note' => '1 profil khusus + PIN, 1 perangkat aktif'],
                    ['label' => '2 Bulan (Sharing)', 'duration' => '2 Bulan', 'type' => 'Sharing 1P1U', 'price' => 54000, 'note' => 'Lebih hemat untuk langganan 2 bulan'],
                    ['label' => '3 Bulan (Sharing)', 'duration' => '3 Bulan', 'type' => 'Sharing 1P1U', 'price' => 79000, 'note' => 'Paling hemat, perpanjangan aman'],
                    ['label' => '1 Bulan (Private)', 'duration' => '1 Bulan', 'type' => 'Private', 'price' => 115000, 'note' => 'Akun utuh 5 profil, bebas atur sendiri'],
                ],
            ],
            [
                'slug' => 'spotify-premium',
                'category' => 'musik',
                'name' => 'Spotify Premium Individual',
                'short_info' => 'Bebas iklan · Download offline · Akun pribadi',
                'description' => 'Dengarkan jutaan lagu dan podcast tanpa iklan dengan kualitas audio tinggi. Bisa menggunakan akun Spotify kamu sendiri (via invite/upgrade) atau akun baru dari Raily Store.',
                'features' => [
                    'Bebas iklan dan bebas skip lagu',
                    'Bisa download playlist untuk mode offline',
                    'Playlist lama tetap aman jika pakai akun sendiri',
                    'Garansi penuh anti-back to free',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['spotify', 'musik', 'lagu', 'audio', 'podcast', 'music'],
                'in_stock' => true,
                'featured' => true,
                'monogram' => 'SP',
                'logo_path' => '/images/logos/spotify.svg',
                'emblem_bg' => '#191414',
                'emblem_color' => '#1DB954',
                'sort_order' => 2,
                'variants' => [
                    ['label' => '1 Bulan', 'duration' => '1 Bulan', 'type' => 'Individual', 'price' => 18000, 'note' => 'Proses cepat via invite / akun baru'],
                    ['label' => '2 Bulan', 'duration' => '2 Bulan', 'type' => 'Individual', 'price' => 34000, 'note' => 'Langganan 2 bulan tanpa putus'],
                    ['label' => '3 Bulan', 'duration' => '3 Bulan', 'type' => 'Individual', 'price' => 49000, 'note' => 'Pilihan favorit untuk pemakaian rutin'],
                ],
            ],
            [
                'slug' => 'disney-plus',
                'category' => 'streaming',
                'name' => 'Disney+ Hotstar Premium',
                'short_info' => 'Marvel, Pixar, Drakor · Login OTP cepat',
                'description' => 'Akses katalog lengkap Disney, Pixar, Marvel, Star Wars, National Geographic, serta drama Korea dan film lokal eksklusif dengan kualitas gambar tajam.',
                'features' => [
                    'Kualitas video hingga Full HD / 4K',
                    'Subtitle Bahasa Indonesia lengkap',
                    'Bisa diakses lewat aplikasi HP, browser, dan TV',
                    'Garansi bantu login dan klaim cepat',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['disney', 'hotstar', 'marvel', 'pixar', 'film', 'nonton', 'kartun'],
                'in_stock' => true,
                'featured' => false,
                'monogram' => 'D+',
                'logo_path' => '/images/logos/disney-plus.svg',
                'emblem_bg' => '#FFFFFF',
                'emblem_color' => '#01147C',
                'sort_order' => 3,
                'variants' => [
                    ['label' => '1 Bulan (Sharing)', 'duration' => '1 Bulan', 'type' => 'Sharing', 'price' => 22000, 'note' => '1 perangkat aktif, login dibantu admin'],
                    ['label' => '3 Bulan (Sharing)', 'duration' => '3 Bulan', 'type' => 'Sharing', 'price' => 60000, 'note' => 'Hemat untuk maraton series 3 bulan'],
                    ['label' => '1 Bulan (Private)', 'duration' => '1 Bulan', 'type' => 'Private', 'price' => 58000, 'note' => 'Akses penuh tanpa antre limit layar'],
                ],
            ],
            [
                'slug' => 'youtube-premium',
                'category' => 'streaming',
                'name' => 'YouTube Premium + YT Music',
                'short_info' => 'Tanpa iklan · Background play · + YT Music',
                'description' => 'Nonton video YouTube tanpa jeda iklan, putar video di latar belakang saat layar terkunci, dan sudah termasuk akses penuh YouTube Music Premium.',
                'features' => [
                    'Bebas iklan di semua perangkat',
                    'Bisa putar di background & download video',
                    'Sudah termasuk YouTube Music Premium',
                    'Upgrade langsung di email Gmail kamu',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['youtube', 'yt', 'video', 'musik', 'nonton', 'tanpa iklan'],
                'in_stock' => true,
                'featured' => true,
                'monogram' => 'YT',
                'logo_path' => '/images/logos/youtube.svg',
                'emblem_bg' => '#E60000',
                'emblem_color' => '#FFFFFF',
                'sort_order' => 4,
                'variants' => [
                    ['label' => '1 Bulan (Famplan)', 'duration' => '1 Bulan', 'type' => 'Invite Email', 'price' => 12000, 'note' => 'Cukup kirim alamat email Gmail kamu'],
                    ['label' => '2 Bulan (Famplan)', 'duration' => '2 Bulan', 'type' => 'Invite Email', 'price' => 22000, 'note' => 'Perpanjangan rapi selama 2 bulan'],
                    ['label' => '3 Bulan (Individual)', 'duration' => '3 Bulan', 'type' => 'Akun Baru', 'price' => 35000, 'note' => 'Akun individual siap pakai 3 bulan'],
                ],
            ],
            [
                'slug' => 'canva-pro',
                'category' => 'desain',
                'name' => 'Canva Pro Team / Designer',
                'short_info' => 'Semua template Pro · Hapus background · Brand Kit',
                'description' => 'Buka seluruh elemen premium, font Pro, Magic Resize, dan fitur hapus latar belakang otomatis di Canva. Upgrade langsung ke akun Canva pribadimu via link invite.',
                'features' => [
                    'Akses jutaan template, foto, dan font Pro',
                    'Background Remover & Magic Studio',
                    'Desain tetap bersifat pribadi di akun kamu',
                    'Garansi aktif penuh sesuai durasi pilihan',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['canva', 'desain', 'design', 'poster', 'presentasi', 'tugas', 'edit'],
                'in_stock' => true,
                'featured' => false,
                'monogram' => 'Cv',
                'logo_path' => null,
                'emblem_bg' => '#00C4CC',
                'emblem_color' => '#1B1F3B',
                'sort_order' => 5,
                'variants' => [
                    ['label' => '1 Bulan', 'duration' => '1 Bulan', 'type' => 'Invite Email', 'price' => 10000, 'note' => 'Langsung aktif di email Canva kamu'],
                    ['label' => '3 Bulan', 'duration' => '3 Bulan', 'type' => 'Invite Email', 'price' => 24000, 'note' => 'Cocok untuk kebutuhan kuliah & konten'],
                    ['label' => '6 Bulan', 'duration' => '6 Bulan', 'type' => 'Invite Email', 'price' => 42000, 'note' => 'Harga hemat untuk setengah tahun'],
                    ['label' => '1 Tahun', 'duration' => '1 Tahun', 'type' => 'Invite Email', 'price' => 75000, 'note' => 'Best value untuk kreator aktif'],
                ],
            ],
            [
                'slug' => 'capcut-pro',
                'category' => 'desain',
                'name' => 'CapCut Pro Video Editor',
                'short_info' => 'Efek Pro · Auto Caption · Tanpa watermark',
                'description' => 'Edit video TikTok, Reels, dan YouTube Shorts lebih cepat dengan efek transisi Pro, Auto Captions, AI Remove Background, dan export resolusi tinggi tanpa watermark.',
                'features' => [
                    'Semua efek, transisi, dan filter Pro terbuka',
                    'Auto Caption Bahasa Indonesia & Inggris',
                    'Bisa dipakai di Android, iOS, dan PC',
                    'Garansi ganti akun jika terjadi kendala',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['capcut', 'edit video', 'reels', 'tiktok', 'editing', 'konten'],
                'in_stock' => true,
                'featured' => false,
                'monogram' => 'CC',
                'logo_path' => null,
                'emblem_bg' => '#1C1C22',
                'emblem_color' => '#FFFFFF',
                'sort_order' => 6,
                'variants' => [
                    ['label' => '1 Bulan (Sharing)', 'duration' => '1 Bulan', 'type' => 'Sharing', 'price' => 20000, 'note' => 'Akun siap pakai di HP atau PC'],
                    ['label' => '2 Bulan (Sharing)', 'duration' => '2 Bulan', 'type' => 'Sharing', 'price' => 38000, 'note' => 'Hemat untuk jadwal konten 2 bulan'],
                    ['label' => '1 Bulan (Private)', 'duration' => '1 Bulan', 'type' => 'Private', 'price' => 65000, 'note' => 'Akun eksklusif 1 pengguna, cloud lega'],
                ],
            ],
            [
                'slug' => 'chatgpt-plus',
                'category' => 'ai',
                'name' => 'ChatGPT Plus',
                'short_info' => 'Model terbaru · Analisis file · Respon cepat',
                'description' => 'Tingkatkan produktivitas belajar, coding, riset, dan penulisan dengan akses model GPT terbaru, unggah dokumen/gambar, serta limit pesan lebih tinggi.',
                'features' => [
                    'Akses model terbaru & analisis data/file',
                    'Generasi gambar dan bantuan coding lebih cepat',
                    'Prioritas akses saat jam sibuk',
                    'Garansi penuh sesuai durasi langganan',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['chatgpt', 'ai', 'openai', 'coding', 'tugas', 'skripsi', 'nulis'],
                'in_stock' => true,
                'featured' => false,
                'monogram' => 'AI',
                'logo_path' => '/images/logos/chatgpt.svg',
                'emblem_bg' => '#74AA9C',
                'emblem_color' => '#FFFFFF',
                'sort_order' => 7,
                'variants' => [
                    ['label' => '1 Bulan (Sharing)', 'duration' => '1 Bulan', 'type' => 'Sharing', 'price' => 45000, 'note' => 'Sharing terbatas agar tetap lancar'],
                    ['label' => '2 Bulan (Sharing)', 'duration' => '2 Bulan', 'type' => 'Sharing', 'price' => 85000, 'note' => 'Langganan 2 bulan lebih hemat'],
                    ['label' => '1 Bulan (Private)', 'duration' => '1 Bulan', 'type' => 'Private', 'price' => 285000, 'note' => 'Akun pribadi penuh tanpa berbagi limit'],
                ],
            ],
            [
                'slug' => 'viu-premium',
                'category' => 'streaming',
                'name' => 'Viu Premium Anti Limit',
                'short_info' => 'Drakor terbaru · Tanpa iklan · Download HD',
                'description' => 'Tonton drama Korea, variety show, dan anime favorit dengan subtitle Indonesia cepat tanpa iklan dan tanpa batas perangkat.',
                'features' => [
                    'Episode terbaru tayang lebih cepat',
                    'Bebas iklan dan bisa download HD',
                    'Anti-limit untuk pemakaian harian',
                    'Garansi aktif selama masa berlangganan',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['viu', 'drakor', 'korea', 'anime', 'nonton', 'film'],
                'in_stock' => true,
                'featured' => false,
                'monogram' => 'Viu',
                'logo_path' => '/images/logos/viu.svg',
                'emblem_bg' => '#1F1C18',
                'emblem_color' => '#F5B919',
                'sort_order' => 8,
                'variants' => [
                    ['label' => '1 Bulan', 'duration' => '1 Bulan', 'type' => 'Private', 'price' => 12000, 'note' => 'Akun private siap pakai'],
                    ['label' => '3 Bulan', 'duration' => '3 Bulan', 'type' => 'Private', 'price' => 29000, 'note' => 'Hemat untuk 3 bulan nonton'],
                    ['label' => '6 Bulan', 'duration' => '6 Bulan', 'type' => 'Private', 'price' => 48000, 'note' => 'Setengah tahun bebas iklan'],
                ],
            ],
            [
                'slug' => 'apple-music',
                'category' => 'musik',
                'name' => 'Apple Music Individual',
                'short_info' => 'Lossless Audio · Spatial Audio · Lirik live',
                'description' => 'Nikmati kualitas suara Lossless dan Dolby Atmos di iPhone, iPad, Mac, maupun Android dengan katalog jutaan lagu bebas iklan.',
                'features' => [
                    'Dukungan Lossless & Spatial Audio',
                    'Lirik sinkron real-time',
                    'Bisa download lagu untuk didengar offline',
                    'Garansi penuh sesuai durasi',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['apple music', 'musik', 'lagu', 'lossless', 'audio', 'iphone'],
                'in_stock' => false,
                'featured' => false,
                'monogram' => 'AM',
                'logo_path' => '/images/logos/apple-music.svg',
                'emblem_bg' => '#FA243C',
                'emblem_color' => '#FFFFFF',
                'sort_order' => 9,
                'variants' => [
                    ['label' => '1 Bulan', 'duration' => '1 Bulan', 'type' => 'Individual', 'price' => 20000, 'note' => 'Stok sedang diisi ulang'],
                    ['label' => '3 Bulan', 'duration' => '3 Bulan', 'type' => 'Individual', 'price' => 55000, 'note' => 'Stok sedang diisi ulang'],
                ],
            ],
            [
                'slug' => 'scribd-everand',
                'category' => 'bacaan',
                'name' => 'Scribd / Everand Premium',
                'short_info' => 'E-book · Audiobook · Dokumen riset',
                'description' => 'Akses jutaan dokumen, jurnal, e-book, dan audiobook untuk kebutuhan kuliah, kerja, maupun bacaan santai tanpa batas unduhan.',
                'features' => [
                    'Download dokumen & PDF tanpa syarat upload',
                    'Akses ribuan e-book dan audiobook',
                    'Bisa dipakai di browser dan aplikasi HP',
                    'Full garansi selama masa aktif',
                ],
                'warranty' => 'Full Garansi',
                'keywords' => ['scribd', 'everand', 'buku', 'ebook', 'pdf', 'dokumen', 'kuliah', 'baca'],
                'in_stock' => true,
                'featured' => false,
                'monogram' => 'Sc',
                'logo_path' => null,
                'emblem_bg' => '#1E7B85',
                'emblem_color' => '#FFFFFF',
                'sort_order' => 10,
                'variants' => [
                    ['label' => '1 Bulan', 'duration' => '1 Bulan', 'type' => 'Private', 'price' => 15000, 'note' => 'Akun private siap login'],
                    ['label' => '2 Bulan', 'duration' => '2 Bulan', 'type' => 'Private', 'price' => 27000, 'note' => 'Cocok untuk periode ujian / tugas akhir'],
                    ['label' => '3 Bulan', 'duration' => '3 Bulan', 'type' => 'Private', 'price' => 38000, 'note' => 'Hemat 3 bulan penuh'],
                ],
            ],
        ];

        foreach ($productsData as $item) {
            $variants = $item['variants'];
            $categorySlug = $item['category'];
            unset($item['variants'], $item['category']);

            $product = Product::updateOrCreate(
                ['slug' => $item['slug']],
                array_merge($item, ['category_id' => $categoryIds[$categorySlug]]),
            );

            if ($product->variants()->count() === 0) {
                foreach ($variants as $idx => $variant) {
                    $product->variants()->create(array_merge($variant, ['sort_order' => $idx + 1]));
                }
            }
        }
    }
}
