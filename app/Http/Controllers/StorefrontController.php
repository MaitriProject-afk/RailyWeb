<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StoreSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function index(): Response
    {
        $settings = StoreSetting::allAsMap();

        $categories = Category::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Category $cat) => [
                'id' => $cat->slug,
                'dbId' => $cat->id,
                'label' => $cat->name,
            ])
            ->values()
            ->all();

        $products = Product::query()
            ->with(['category', 'variants'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Product $product) => [
                'id' => $product->slug,
                'dbId' => $product->id,
                'name' => $product->name,
                'category' => $product->category?->slug ?? 'lainnya',
                'categoryName' => $product->category?->name ?? 'Lainnya',
                'shortInfo' => $product->short_info,
                'description' => $product->description,
                'features' => $product->features ?? [],
                'warranty' => $product->warranty,
                'keywords' => $product->keywords ?? [],
                'inStock' => (bool) $product->in_stock,
                'featured' => (bool) $product->featured,
                'monogram' => $product->monogram,
                'logo' => $product->logo_path,
                'emblemBg' => $product->emblem_bg,
                'emblemColor' => $product->emblem_color,
                'variants' => $product->variants->map(fn (ProductVariant $v) => [
                    'id' => (string) $v->id,
                    'label' => $v->label,
                    'duration' => $v->duration,
                    'type' => $v->type,
                    'price' => (int) $v->price,
                    'note' => $v->note ?? '',
                ])->values()->all(),
            ])
            ->values()
            ->all();

        $siteUrl = rtrim($settings['site_url'] ?? 'https://railystore.web.id', '/');
        $seoTitle = $settings['seo_title'] ?? 'Raily Store - Pusat Akun Premium Murah';
        $seoDescription = $settings['seo_description'] ?? StoreSetting::defaults()['seo_description'];

        $itemListElements = [];
        foreach (array_slice($products, 0, 12) as $idx => $p) {
            if (empty($p['variants'])) {
                continue;
            }
            $prices = array_column($p['variants'], 'price');
            $itemListElements[] = [
                '@type' => 'ListItem',
                'position' => $idx + 1,
                'item' => [
                    '@type' => 'Product',
                    'name' => $p['name'],
                    'description' => $p['description'],
                    'brand' => [
                        '@type' => 'Brand',
                        'name' => $settings['store_name'] ?? 'Raily Store',
                    ],
                    'offers' => [
                        '@type' => 'AggregateOffer',
                        'priceCurrency' => 'IDR',
                        'lowPrice' => min($prices),
                        'highPrice' => max($prices),
                        'offerCount' => count($prices),
                        'availability' => $p['inStock']
                            ? 'https://schema.org/InStock'
                            : 'https://schema.org/OutOfStock',
                    ],
                ],
            ];
        }

        $jsonLd = [
            '@context' => 'https://schema.org',
            '@graph' => [
                [
                    '@type' => 'WebSite',
                    '@id' => $siteUrl.'/#website',
                    'url' => $siteUrl,
                    'name' => $settings['store_name'] ?? 'Raily Store',
                    'alternateName' => ['Raily Store', 'RailyStore', 'Raily Store Akun Premium'],
                    'description' => $seoDescription,
                    'inLanguage' => 'id-ID',
                ],
                [
                    '@type' => 'Store',
                    '@id' => $siteUrl.'/#store',
                    'name' => $settings['store_name'] ?? 'Raily Store',
                    'url' => $siteUrl,
                    'logo' => $siteUrl.'/images/raily-logo.jpg',
                    'image' => $siteUrl.'/images/raily-banner.jpg',
                    'description' => $seoDescription,
                    'priceRange' => 'Rp10.000 - Rp285.000',
                    'telephone' => '+'.$settings['whatsapp_number'],
                ],
                [
                    '@type' => 'ItemList',
                    'name' => 'Katalog Akun Premium Raily Store',
                    'itemListElement' => $itemListElements,
                ],
            ],
        ];

        return Inertia::render('Welcome', [
            'categories' => array_merge([['id' => 'all', 'label' => 'Semua Produk']], $categories),
            'products' => $products,
            'storeSettings' => $settings,
        ])->withViewData([
            'seo' => [
                'title' => $seoTitle,
                'description' => $seoDescription,
                'canonical' => $siteUrl.'/',
                'ogImage' => $siteUrl.'/images/raily-banner.jpg',
                'robots' => 'index, follow, max-image-preview:large',
                'jsonLd' => $jsonLd,
            ],
        ]);
    }

    public function storeOrder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_whatsapp' => ['required', 'string', 'max:30'],
            'payment_method' => ['required', 'string', 'max:60'],
            'note' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.variant_id' => ['required', 'integer', 'exists:product_variants,id'],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:50'],
        ]);

        $variantIds = collect($validated['items'])->pluck('variant_id')->unique()->all();
        $variants = ProductVariant::with('product')->whereIn('id', $variantIds)->get()->keyBy('id');

        $orderItems = [];
        $totalAmount = 0;

        foreach ($validated['items'] as $row) {
            $variant = $variants->get($row['variant_id']);
            if (! $variant || ! $variant->product || ! $variant->product->in_stock) {
                return response()->json([
                    'message' => 'Salah satu produk sedang habis atau tidak tersedia.',
                ], 422);
            }

            $qty = (int) $row['qty'];
            $lineTotal = $variant->price * $qty;
            $totalAmount += $lineTotal;

            $orderItems[] = [
                'product_id' => $variant->product->id,
                'product_name' => $variant->product->name,
                'variant_id' => $variant->id,
                'variant_label' => $variant->label,
                'variant_type' => $variant->type,
                'price' => $variant->price,
                'qty' => $qty,
                'subtotal' => $lineTotal,
            ];
        }

        $orderCode = 'RLY-'.now()->format('ymd').'-'.strtoupper(Str::random(4));

        $order = Order::create([
            'order_code' => $orderCode,
            'customer_name' => $validated['customer_name'],
            'customer_whatsapp' => $validated['customer_whatsapp'],
            'payment_method' => $validated['payment_method'],
            'note' => $validated['note'] ?? null,
            'items' => $orderItems,
            'total_amount' => $totalAmount,
            'status' => 'pending',
        ]);

        return response()->json([
            'order_code' => $order->order_code,
            'total_amount' => $order->total_amount,
        ], 201);
    }

    public function sitemap(): HttpResponse
    {
        $settings = StoreSetting::allAsMap();
        $siteUrl = rtrim($settings['site_url'] ?? 'https://railystore.web.id', '/');
        $lastmod = Product::query()->max('updated_at') ?? now()->toAtomString();
        $lastmodIso = \Illuminate\Support\Carbon::parse($lastmod)->toAtomString();

        $xml = <<<XML
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>{$siteUrl}/</loc>
    <lastmod>{$lastmodIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
XML;

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
