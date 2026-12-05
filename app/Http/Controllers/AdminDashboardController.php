<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\StoreSetting;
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
            $product->variants()->create([
                'label' => $variant['label'],
                'duration' => $variant['duration'],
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
            $product->variants()->create([
                'label' => $variant['label'],
                'duration' => $variant['duration'],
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

    public function updateOrderStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,diproses,selesai,dibatalkan'],
        ]);

        $order->update(['status' => $validated['status']]);

        return back()->with('success', "Status pesanan {$order->order_code} diperbarui menjadi {$validated['status']}.");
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
