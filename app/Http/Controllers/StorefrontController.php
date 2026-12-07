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
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function index(): Response
    {
        return $this->renderStorefront();
    }

    public function showProduct(Product $product): Response
    {
        $product->load(['category', 'variants']);

        return $this->renderStorefront($product);
    }

    private function renderStorefront(?Product $activeProduct = null): Response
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
                    'durationDays' => (int) ($v->duration_days ?? 30),
                    'hasWarranty' => (bool) ($v->has_warranty ?? true),
                    'type' => $v->type,
                    'price' => (int) $v->price,
                    'note' => $v->note ?? '',
                ])->values()->all(),
            ])
            ->values()
            ->all();

        $siteUrl = rtrim($settings['site_url'] ?? 'https://railystore.web.id', '/');
        $storeName = $settings['store_name'] ?? 'Raily Store';
        $seoTitle = $settings['seo_title'] ?? 'Raily Store - Pusat Akun Premium Murah';
        $seoDescription = $settings['seo_description'] ?? StoreSetting::defaults()['seo_description'];
        $canonicalUrl = $siteUrl.'/';

        if ($activeProduct) {
            $prices = $activeProduct->variants->pluck('price')->map(fn ($p) => (int) $p)->all();
            $minPrice = ! empty($prices) ? min($prices) : 0;
            $maxPrice = ! empty($prices) ? max($prices) : 0;
            $formattedMin = 'Rp '.number_format($minPrice, 0, ',', '.');

            $seoTitle = "{$activeProduct->name} Murah - {$storeName}";
            $seoDescription = Str::limit(
                "Beli {$activeProduct->name} mulai {$formattedMin} di {$storeName}. {$activeProduct->description}",
                160,
            );
            $canonicalUrl = "{$siteUrl}/produk/{$activeProduct->slug}";

            $jsonLd = [
                '@context' => 'https://schema.org',
                '@graph' => [
                    [
                        '@type' => 'Product',
                        'name' => $activeProduct->name,
                        'description' => $activeProduct->description,
                        'url' => $canonicalUrl,
                        'image' => $activeProduct->logo_path
                            ? $siteUrl.$activeProduct->logo_path
                            : $siteUrl.'/images/raily-banner.jpg',
                        'brand' => [
                            '@type' => 'Brand',
                            'name' => $storeName,
                        ],
                        'offers' => [
                            '@type' => 'AggregateOffer',
                            'priceCurrency' => 'IDR',
                            'lowPrice' => $minPrice,
                            'highPrice' => $maxPrice,
                            'offerCount' => count($prices),
                            'availability' => $activeProduct->in_stock
                                ? 'https://schema.org/InStock'
                                : 'https://schema.org/OutOfStock',
                            'url' => $canonicalUrl,
                        ],
                    ],
                    [
                        '@type' => 'BreadcrumbList',
                        'itemListElement' => [
                            [
                                '@type' => 'ListItem',
                                'position' => 1,
                                'name' => $storeName,
                                'item' => $siteUrl.'/',
                            ],
                            [
                                '@type' => 'ListItem',
                                'position' => 2,
                                'name' => $activeProduct->name,
                                'item' => $canonicalUrl,
                            ],
                        ],
                    ],
                ],
            ];
        } else {
            $itemListElements = [];
            foreach (array_slice($products, 0, 12) as $idx => $p) {
                if (empty($p['variants'])) {
                    continue;
                }
                $prices = array_column($p['variants'], 'price');
                $productUrl = "{$siteUrl}/produk/{$p['id']}";
                $itemListElements[] = [
                    '@type' => 'ListItem',
                    'position' => $idx + 1,
                    'url' => $productUrl,
                    'item' => [
                        '@type' => 'Product',
                        'name' => $p['name'],
                        'url' => $productUrl,
                        'description' => $p['description'],
                        'brand' => [
                            '@type' => 'Brand',
                            'name' => $storeName,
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
                        'name' => $storeName,
                        'alternateName' => ['Raily Store', 'RailyStore', 'Raily Store Akun Premium'],
                        'description' => $seoDescription,
                        'inLanguage' => 'id-ID',
                    ],
                    [
                        '@type' => 'Store',
                        '@id' => $siteUrl.'/#store',
                        'name' => $storeName,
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
        }

        return Inertia::render('Welcome', [
            'categories' => array_merge([['id' => 'all', 'label' => 'Semua Produk']], $categories),
            'products' => $products,
            'storeSettings' => $settings,
            'initialProductSlug' => $activeProduct?->slug,
        ])->withViewData([
            'seo' => [
                'title' => $seoTitle,
                'description' => $seoDescription,
                'canonical' => $canonicalUrl,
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
        $products = Product::query()
            ->select(['slug', 'updated_at'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $homeLastmod = $products->max('updated_at') ?? now();
        $homeLastmodIso = Carbon::parse($homeLastmod)->toAtomString();

        $urls = [];
        $urls[] = <<<XML
  <url>
    <loc>{$siteUrl}/</loc>
    <lastmod>{$homeLastmodIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
XML;

        foreach ($products as $product) {
            $lastmodIso = Carbon::parse($product->updated_at ?? now())->toAtomString();
            $loc = htmlspecialchars("{$siteUrl}/produk/{$product->slug}", ENT_XML1);
            $urls[] = <<<XML
  <url>
    <loc>{$loc}</loc>
    <lastmod>{$lastmodIso}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
XML;
        }

        $body = implode("\n", $urls);
        $xml = <<<XML
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{$body}
</urlset>
XML;

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
