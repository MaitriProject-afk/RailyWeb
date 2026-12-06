<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\StoreSetting;
use App\Models\User;
use Database\Seeders\RailyStoreSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RailyStoreTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RailyStoreSeeder::class);
    }

    public function test_storefront_renders_with_seo_metadata_and_json_ld(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertSee('Raily Store - Pusat Akun Premium Murah');
        $response->assertSee('https://railystore.web.id/', false);
        $response->assertSee('application/ld+json', false);
    }

    public function test_sitemap_returns_valid_xml(): void
    {
        $response = $this->get('/sitemap.xml');

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'application/xml; charset=UTF-8');
        $response->assertSee('https://railystore.web.id/', false);
        $response->assertSee('https://railystore.web.id/produk/netflix-premium', false);
        $response->assertSee('https://railystore.web.id/produk/spotify-premium', false);
    }

    public function test_product_deep_link_renders_unique_seo_metadata(): void
    {
        $response = $this->get('/produk/netflix-premium');

        $response->assertStatus(200);
        $response->assertSee('Netflix Premium UHD 4K Murah - Raily Store');
        $response->assertSee('https://railystore.web.id/produk/netflix-premium', false);
        $response->assertSee('BreadcrumbList', false);
    }

    public function test_admin_dashboard_is_protected_from_guests(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/login')
            ->assertStatus(200)
            ->assertSee('noindex, nofollow', false);
    }

    public function test_admin_can_login_update_whatsapp_and_toggle_stock(): void
    {
        $admin = User::where('email', 'railystore02@gmail.com')->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin')
            ->assertStatus(200)
            ->assertSee('noindex, nofollow', false);

        $this->actingAs($admin)
            ->post('/admin/settings', [
                'store_name' => 'Raily Store',
                'tagline' => 'Pusat Akun Premium Murah, Cepat & Bergaransi!',
                'whatsapp_number' => '081299998888',
                'whatsapp_display' => '0812-9999-8888',
                'operating_hours' => 'Setiap hari, 08.00 - 22.00 WIB',
                'site_url' => 'https://railystore.web.id',
                'seo_title' => 'Raily Store - Pusat Akun Premium Murah',
                'seo_description' => 'Pusat akun premium murah bergaransi.',
            ])
            ->assertRedirect();

        $this->assertSame('6281299998888', StoreSetting::allAsMap()['whatsapp_number']);

        $product = Product::firstOrFail();
        $before = $product->in_stock;

        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}/toggle-stock")
            ->assertRedirect();

        $this->assertSame(! $before, $product->fresh()->in_stock);
    }

    public function test_customer_can_submit_web_order(): void
    {
        $product = Product::where('in_stock', true)->with('variants')->firstOrFail();
        $variant = $product->variants->firstOrFail();

        $response = $this->postJson('/orders', [
            'customer_name' => 'Budi Santoso',
            'customer_whatsapp' => '081234567890',
            'payment_method' => 'QRIS',
            'note' => 'budi@example.com',
            'items' => [
                ['variant_id' => $variant->id, 'qty' => 2],
            ],
        ]);

        $response->assertCreated();
        $response->assertJsonPath('total_amount', $variant->price * 2);
        $this->assertDatabaseHas('orders', [
            'customer_name' => 'Budi Santoso',
            'total_amount' => $variant->price * 2,
            'status' => 'pending',
        ]);
    }
}
