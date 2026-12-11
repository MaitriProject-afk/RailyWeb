<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\StoreSetting;
use App\Models\User;
use App\Models\Warranty;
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

    public function test_admin_can_record_and_claim_warranty(): void
    {
        $admin = User::where('email', 'railystore02@gmail.com')->firstOrFail();
        $product = Product::with('variants')->firstOrFail();
        $variant = $product->variants->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/warranties', [
                'product_id' => $product->id,
                'product_variant_id' => $variant->id,
                'product_name' => $product->name,
                'variant_label' => $variant->label,
                'variant_type' => $variant->type,
                'price' => $variant->price,
                'customer_name' => 'Rina Sari',
                'customer_whatsapp' => '081234567890',
                'account_info' => 'akun01@raily.id | PIN 1234',
                'purchased_at' => '2026-12-07',
                'expires_at' => '2027-01-06',
                'note' => 'Bayar QRIS',
            ])
            ->assertRedirect();

        $warranty = Warranty::where('customer_name', 'Rina Sari')->firstOrFail();
        $this->assertStringStartsWith('GRN-', $warranty->warranty_code);

        $this->actingAs($admin)
            ->post("/admin/warranties/{$warranty->id}/claim", [
                'new_account_info' => 'akun02@raily.id | PIN 5678',
                'claim_note' => 'Kena hold, diganti akun baru',
            ])
            ->assertRedirect();

        $warranty->refresh();
        $this->assertSame(1, $warranty->claim_count);
        $this->assertSame('akun02@raily.id | PIN 5678', $warranty->account_info);
        $this->assertSame('2027-01-06', $warranty->expires_at->format('Y-m-d'));
    }

    public function test_admin_can_record_no_warranty_sale_and_claims_are_blocked(): void
    {
        $admin = User::where('email', 'railystore02@gmail.com')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/warranties', [
                'product_name' => 'Netflix Promo Trial',
                'variant_label' => '1 Bulan (No Garansi)',
                'variant_type' => 'Sharing',
                'price' => 15000,
                'customer_name' => 'Andi Pratama',
                'customer_whatsapp' => '081200001111',
                'has_warranty' => false,
                'purchased_at' => '2026-12-07',
                'expires_at' => null,
            ])
            ->assertRedirect();

        $record = Warranty::where('customer_name', 'Andi Pratama')->firstOrFail();
        $this->assertFalse($record->has_warranty);
        $this->assertNull($record->expires_at);

        $this->actingAs($admin)
            ->post("/admin/warranties/{$record->id}/claim", [
                'claim_note' => 'Coba klaim',
            ])
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertSame(0, $record->fresh()->claim_count);
    }

    public function test_admin_can_configure_promo_popup(): void
    {
        $admin = User::where('email', 'railystore02@gmail.com')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/promo-popup', [
                'popup_enabled' => true,
                'popup_mode' => 'text_only',
                'popup_badge' => 'FLASH SALE',
                'popup_title' => 'Diskon Akhir Pekan!',
                'popup_body' => 'Netflix 1 Bulan cuma Rp 15.000',
                'popup_cta_text' => 'Lihat Promo',
                'popup_cta_url' => '#katalog',
                'popup_frequency' => 'session',
            ])
            ->assertRedirect();

        $settings = StoreSetting::allAsMap();
        $this->assertSame('1', $settings['popup_enabled']);
        $this->assertSame('text_only', $settings['popup_mode']);
        $this->assertSame('Diskon Akhir Pekan!', $settings['popup_title']);
    }
}
