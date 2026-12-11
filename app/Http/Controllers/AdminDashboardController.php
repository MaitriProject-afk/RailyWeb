<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\StoreSetting;
use App\Models\Warranty;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        $categories = Category::query()
            ->withCount('products')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        $products = Product::query()
            ->with(['category', 'variants'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $orders = Order::query()
            ->latest()
            ->limit(50)
            ->get();

        $warranties = Warranty::query()
            ->orderByDesc('purchased_at')
            ->orderByDesc('id')
            ->limit(300)
            ->get();

        $today = now()->startOfDay();
        $soonCutoff = now()->addDays(5)->endOfDay();

        $warrantyStats = [
            'activeCount' => Warranty::where('has_warranty', true)
                ->whereNotNull('expires_at')
                ->whereDate('expires_at', '>=', $today->toDateString())
                ->count(),
            'expiringSoonCount' => Warranty::where('has_warranty', true)
                ->whereNotNull('expires_at')
                ->whereDate('expires_at', '>=', $today->toDateString())
                ->whereDate('expires_at', '<=', $soonCutoff->toDateString())
                ->count(),
            'expiredCount' => Warranty::where('has_warranty', true)
                ->whereNotNull('expires_at')
                ->whereDate('expires_at', '<', $today->toDateString())
                ->count(),
            'noWarrantyCount' => Warranty::where('has_warranty', false)->count(),
            'todayRevenue' => (int) Warranty::whereDate('purchased_at', $today->toDateString())->sum('price'),
            'todayCount' => Warranty::whereDate('purchased_at', $today->toDateString())->count(),
            'monthRevenue' => (int) Warranty::whereYear('purchased_at', $today->year)
                ->whereMonth('purchased_at', $today->month)
                ->sum('price'),
            'monthCount' => Warranty::whereYear('purchased_at', $today->year)
                ->whereMonth('purchased_at', $today->month)
                ->count(),
        ];

        $logoDir = public_path('images/logos');
        $availableLogos = [];
        if (File::isDirectory($logoDir)) {
            foreach (File::files($logoDir) as $file) {
                $availableLogos[] = '/images/logos/'.$file->getFilename();
            }
            sort($availableLogos);
        }

        return Inertia::render('Admin/Dashboard', [
            'categories' => $categories,
            'products' => $products,
            'orders' => $orders,
            'warranties' => $warranties,
            'warrantyStats' => $warrantyStats,
            'settings' => StoreSetting::allAsMap(),
            'availableLogos' => $availableLogos,
        ])->withViewData([
            'seo' => [
                'title' => 'Admin Dashboard - Raily Store',
                'description' => 'Panel pengelolaan internal Raily Store.',
                'robots' => 'noindex, nofollow',
            ],
        ]);
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $data = $this->validateProduct($request);
        $logoPath = $this->resolveLogoPath($request, $data['logo_path'] ?? null);

        $baseSlug = Str::slug($data['name']);
        $slug = $baseSlug;
        $counter = 2;
        while (Product::where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.$counter++;
        }

        $product = Product::create([
            'category_id' => $data['category_id'],
            'slug' => $slug,
            'name' => $data['name'],
            'short_info' => $data['short_info'],
            'description' => $data['description'],
            'features' => $data['features'] ?? [],
            'warranty' => $data['warranty'],
            'keywords' => $data['keywords'] ?? [],
            'in_stock' => (bool) ($data['in_stock'] ?? true),
            'featured' => (bool) ($data['featured'] ?? false),
            'monogram' => $data['monogram'] ?: strtoupper(Str::substr($data['name'], 0, 2)),
            'logo_path' => $logoPath,
            'emblem_bg' => $data['emblem_bg'] ?: '#4A1D2B',
            'emblem_color' => $data['emblem_color'] ?: '#FFFFFF',
            'sort_order' => (Product::max('sort_order') ?? 0) + 1,
        ]);

        foreach ($data['variants'] as $idx => $variant) {
            $hasWarranty = array_key_exists('has_warranty', $variant) ? (bool) $variant['has_warranty'] : true;
            $product->variants()->create([
                'label' => $variant['label'],
                'duration' => $variant['duration'],
                'duration_days' => $hasWarranty
                    ? (int) ($variant['duration_days'] ?? $this->inferDurationDays($variant['duration']))
                    : 0,
                'has_warranty' => $hasWarranty,
                'type' => $variant['type'],
                'price' => (int) $variant['price'],
                'note' => $variant['note'] ?? '',
                'sort_order' => $idx + 1,
            ]);
        }

        return back()->with('success', "Produk \"{$product->name}\" berhasil ditambahkan.");
    }

    public function updateProduct(Request $request, Product $product): RedirectResponse
    {
        $data = $this->validateProduct($request);
        $logoPath = $this->resolveLogoPath($request, $data['logo_path'] ?? $product->logo_path);

        $product->update([
            'category_id' => $data['category_id'],
            'name' => $data['name'],
            'short_info' => $data['short_info'],
            'description' => $data['description'],
            'features' => $data['features'] ?? [],
            'warranty' => $data['warranty'],
            'keywords' => $data['keywords'] ?? [],
            'in_stock' => (bool) ($data['in_stock'] ?? false),
            'featured' => (bool) ($data['featured'] ?? false),
            'monogram' => $data['monogram'] ?: $product->monogram,
            'logo_path' => $logoPath,
            'emblem_bg' => $data['emblem_bg'] ?: $product->emblem_bg,
            'emblem_color' => $data['emblem_color'] ?: $product->emblem_color,
        ]);

        $product->variants()->delete();
        foreach ($data['variants'] as $idx => $variant) {
            $hasWarranty = array_key_exists('has_warranty', $variant) ? (bool) $variant['has_warranty'] : true;
            $product->variants()->create([
                'label' => $variant['label'],
                'duration' => $variant['duration'],
                'duration_days' => $hasWarranty
                    ? (int) ($variant['duration_days'] ?? $this->inferDurationDays($variant['duration']))
                    : 0,
                'has_warranty' => $hasWarranty,
                'type' => $variant['type'],
                'price' => (int) $variant['price'],
                'note' => $variant['note'] ?? '',
                'sort_order' => $idx + 1,
            ]);
        }

        return back()->with('success', "Produk \"{$product->name}\" berhasil diperbarui.");
    }

    public function destroyProduct(Product $product): RedirectResponse
    {
        $name = $product->name;
        $product->delete();

        return back()->with('success', "Produk \"{$name}\" berhasil dihapus.");
    }

    public function toggleStock(Product $product): RedirectResponse
    {
        $product->update(['in_stock' => ! $product->in_stock]);
        $status = $product->in_stock ? 'Ready' : 'Habis';

        return back()->with('success', "Stok \"{$product->name}\" diubah menjadi {$status}.");
    }

    public function toggleFeatured(Product $product): RedirectResponse
    {
        $product->update(['featured' => ! $product->featured]);

        return back()->with('success', "Status favorit \"{$product->name}\" diperbarui.");
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
        ]);

        $slug = Str::slug($validated['name']);
        if (Category::where('slug', $slug)->exists()) {
            return back()->withErrors(['name' => 'Kategori dengan nama tersebut sudah ada.']);
        }

        Category::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'sort_order' => (Category::max('sort_order') ?? 0) + 1,
        ]);

        return back()->with('success', "Kategori \"{$validated['name']}\" berhasil ditambahkan.");
    }

    public function destroyCategory(Category $category): RedirectResponse
    {
        if ($category->products()->exists()) {
            return back()->with('error', 'Kategori masih memiliki produk. Pindahkan atau hapus produknya dulu.');
        }

        $name = $category->name;
        $category->delete();

        return back()->with('success', "Kategori \"{$name}\" dihapus.");
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'store_name' => ['required', 'string', 'max:100'],
            'tagline' => ['required', 'string', 'max:200'],
            'whatsapp_number' => ['required', 'string', 'max:25'],
            'whatsapp_display' => ['required', 'string', 'max:35'],
            'operating_hours' => ['required', 'string', 'max:120'],
            'site_url' => ['required', 'url', 'max:150'],
            'seo_title' => ['required', 'string', 'max:160'],
            'seo_description' => ['required', 'string', 'max:320'],
        ]);

        // Normalize WhatsApp number to international digits (e.g. 0812... -> 62812...)
        $digits = preg_replace('/\D+/', '', $validated['whatsapp_number']);
        if (str_starts_with($digits, '0')) {
            $digits = '62'.substr($digits, 1);
        }
        $validated['whatsapp_number'] = $digits;

        StoreSetting::setMany($validated);

        return back()->with('success', 'Pengaturan toko, nomor WhatsApp, dan SEO berhasil disimpan.');
    }

    public function updatePromoPopup(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'popup_enabled' => ['boolean'],
            'popup_mode' => ['required', 'in:image_and_text,image_only,text_only'],
            'popup_badge' => ['nullable', 'string', 'max:60'],
            'popup_title' => ['nullable', 'string', 'max:140'],
            'popup_body' => ['nullable', 'string', 'max:1500'],
            'popup_cta_text' => ['nullable', 'string', 'max:80'],
            'popup_cta_url' => ['nullable', 'string', 'max:300'],
            'popup_frequency' => ['required', 'in:session,daily,always'],
            'popup_remove_image' => ['boolean'],
            'popup_image_file' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,gif', 'max:3072'],
        ]);

        $current = StoreSetting::allAsMap();
        $imagePath = $current['popup_image'] ?? '';

        if ($request->boolean('popup_remove_image')) {
            $imagePath = '';
        }

        if ($request->hasFile('popup_image_file')) {
            $file = $request->file('popup_image_file');
            $dir = public_path('images/promo');
            if (! File::isDirectory($dir)) {
                File::makeDirectory($dir, 0755, true);
            }
            $filename = 'promo-'.time().'-'.Str::random(4).'.'.$file->getClientOriginalExtension();
            $file->move($dir, $filename);
            $imagePath = '/images/promo/'.$filename;
        }

        StoreSetting::setMany([
            'popup_enabled' => $request->boolean('popup_enabled') ? '1' : '0',
            'popup_mode' => $validated['popup_mode'],
            'popup_badge' => $validated['popup_badge'] ?? '',
            'popup_title' => $validated['popup_title'] ?? '',
            'popup_body' => $validated['popup_body'] ?? '',
            'popup_image' => $imagePath,
            'popup_cta_text' => $validated['popup_cta_text'] ?? '',
            'popup_cta_url' => $validated['popup_cta_url'] ?? '',
            'popup_frequency' => $validated['popup_frequency'],
            'popup_version' => (string) time(),
        ]);

        return back()->with('success', 'Pengaturan Pop-up Promo berhasil disimpan!');
    }

    public function updateOrderStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,diproses,selesai,dibatalkan'],
        ]);

        $order->update(['status' => $validated['status']]);

        return back()->with('success', "Status pesanan {$order->order_code} diperbarui menjadi {$validated['status']}.");
    }

    public function storeWarranty(Request $request): RedirectResponse
    {
        $data = $this->validateWarranty($request);
        $hasWarranty = (bool) ($data['has_warranty'] ?? true);
        if (! $hasWarranty) {
            $data['expires_at'] = null;
        }
        $data['has_warranty'] = $hasWarranty;

        do {
            $code = 'GRN-'.now()->format('ymd').'-'.strtoupper(Str::random(4));
        } while (Warranty::where('warranty_code', $code)->exists());

        Warranty::create(array_merge($data, [
            'warranty_code' => $code,
            'claim_count' => 0,
            'claim_history' => [],
        ]));

        $label = $hasWarranty ? 'Garansi' : 'Transaksi (No Garansi)';

        return back()->with('success', "{$label} {$code} untuk {$data['customer_name']} berhasil dicatat.");
    }

    public function updateWarranty(Request $request, Warranty $warranty): RedirectResponse
    {
        $data = $this->validateWarranty($request);
        $hasWarranty = (bool) ($data['has_warranty'] ?? true);
        if (! $hasWarranty) {
            $data['expires_at'] = null;
        }
        $data['has_warranty'] = $hasWarranty;

        $warranty->update($data);

        return back()->with('success', "Data {$warranty->warranty_code} berhasil diperbarui.");
    }

    public function claimWarranty(Request $request, Warranty $warranty): RedirectResponse
    {
        if (! $warranty->has_warranty) {
            return back()->with('error', "Transaksi {$warranty->warranty_code} tercatat No Garansi dan tidak dapat diklaim.");
        }

        $validated = $request->validate([
            'new_account_info' => ['nullable', 'string', 'max:500'],
            'claim_note' => ['required', 'string', 'max:400'],
        ]);

        $history = $warranty->claim_history ?? [];
        $history[] = [
            'claimed_at' => now()->format('Y-m-d H:i'),
            'previous_account_info' => $warranty->account_info,
            'new_account_info' => $validated['new_account_info'] ?: $warranty->account_info,
            'note' => $validated['claim_note'],
        ];

        $warranty->update([
            'claim_count' => $warranty->claim_count + 1,
            'claim_history' => $history,
            'account_info' => filled($validated['new_account_info'])
                ? $validated['new_account_info']
                : $warranty->account_info,
        ]);

        $expLabel = $warranty->expires_at ? $warranty->expires_at->format('d M Y') : '-';

        return back()->with('success', "Klaim garansi {$warranty->warranty_code} berhasil dicatat (masa berlaku tetap s/d {$expLabel}).");
    }

    public function destroyWarranty(Warranty $warranty): RedirectResponse
    {
        $code = $warranty->warranty_code;
        $warranty->delete();

        return back()->with('success', "Catatan garansi {$code} berhasil dihapus.");
    }

    private function validateWarranty(Request $request): array
    {
        $hasWarranty = $request->boolean('has_warranty', true);

        return $request->validate([
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
            'product_variant_id' => ['nullable', 'integer', 'exists:product_variants,id'],
            'product_name' => ['required', 'string', 'max:140'],
            'variant_label' => ['required', 'string', 'max:100'],
            'variant_type' => ['nullable', 'string', 'max:80'],
            'price' => ['required', 'integer', 'min:0'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_whatsapp' => ['required', 'string', 'max:35'],
            'account_info' => ['nullable', 'string', 'max:500'],
            'has_warranty' => ['boolean'],
            'purchased_at' => ['required', 'date'],
            'expires_at' => $hasWarranty
                ? ['required', 'date', 'after_or_equal:purchased_at']
                : ['nullable', 'date'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);
    }

    private function inferDurationDays(string $duration): int
    {
        $text = strtolower($duration);
        if (preg_match('/(\d+)\s*tahun/', $text, $m)) {
            return (int) $m[1] * 365;
        }
        if (preg_match('/(\d+)\s*bulan/', $text, $m)) {
            return (int) $m[1] * 30;
        }
        if (preg_match('/(\d+)\s*minggu/', $text, $m)) {
            return (int) $m[1] * 7;
        }
        if (preg_match('/(\d+)\s*hari/', $text, $m)) {
            return (int) $m[1];
        }

        return 30;
    }

    private function validateProduct(Request $request): array
    {
        return $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:140'],
            'short_info' => ['required', 'string', 'max:180'],
            'description' => ['required', 'string', 'max:2000'],
            'features' => ['nullable', 'array'],
            'features.*' => ['string', 'max:200'],
            'warranty' => ['required', 'string', 'max:80'],
            'keywords' => ['nullable', 'array'],
            'keywords.*' => ['string', 'max:60'],
            'in_stock' => ['boolean'],
            'featured' => ['boolean'],
            'monogram' => ['nullable', 'string', 'max:8'],
            'logo_path' => ['nullable', 'string', 'max:255'],
            'logo_file' => ['nullable', 'file', 'mimes:svg,png,jpg,jpeg,webp', 'max:1024'],
            'emblem_bg' => ['nullable', 'string', 'max:20'],
            'emblem_color' => ['nullable', 'string', 'max:20'],
            'variants' => ['required', 'array', 'min:1'],
            'variants.*.label' => ['required', 'string', 'max:80'],
            'variants.*.duration' => ['required', 'string', 'max:50'],
            'variants.*.duration_days' => ['nullable', 'integer', 'min:0', 'max:3650'],
            'variants.*.has_warranty' => ['nullable', 'boolean'],
            'variants.*.type' => ['required', 'string', 'max:60'],
            'variants.*.price' => ['required', 'integer', 'min:0'],
            'variants.*.note' => ['nullable', 'string', 'max:180'],
        ]);
    }

    private function resolveLogoPath(Request $request, ?string $fallback): ?string
    {
        if ($request->hasFile('logo_file')) {
            $file = $request->file('logo_file');
            $filename = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)).'-'.time().'.'.$file->getClientOriginalExtension();
            $file->move(public_path('images/logos'), $filename);

            return '/images/logos/'.$filename;
        }

        return $fallback ?: null;
    }
}
