<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StoreSetting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function defaults(): array
    {
        return [
            'store_name' => 'Raily Store',
            'tagline' => 'Pusat Akun Premium Murah, Cepat & Bergaransi!',
            'whatsapp_number' => '6281200000000',
            'whatsapp_display' => '0812-0000-0000',
            'operating_hours' => 'Setiap hari, 08.00 - 22.00 WIB',
            'site_url' => 'https://railystore.web.id',
            'seo_title' => 'Raily Store - Pusat Akun Premium Murah',
            'seo_description' => 'Raily Store (railystore.web.id) adalah pusat akun premium murah, cepat, dan bergaransi: Netflix 4K, Spotify, Disney+, YouTube Premium, Canva Pro, CapCut, dan ChatGPT Plus.',
            'popup_enabled' => '0',
            'popup_mode' => 'image_and_text',
            'popup_badge' => 'FLASH SALE',
            'popup_title' => 'Promo Spesial Raily Store!',
            'popup_body' => '',
            'popup_image' => '',
            'popup_cta_text' => 'Lihat Katalog Promo',
            'popup_cta_url' => '#katalog',
            'popup_frequency' => 'session',
            'popup_version' => '1',
        ];
    }

    public static function allAsMap(): array
    {
        $stored = static::query()->pluck('value', 'key')->all();

        return array_merge(static::defaults(), array_filter($stored, fn ($v) => $v !== null));
    }

    public static function setMany(array $pairs): void
    {
        foreach ($pairs as $key => $value) {
            static::updateOrCreate(
                ['key' => $key],
                ['value' => $value ?? ''],
            );
        }
    }
}
