<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'slug',
        'name',
        'short_info',
        'description',
        'features',
        'warranty',
        'keywords',
        'in_stock',
        'featured',
        'monogram',
        'logo_path',
        'emblem_bg',
        'emblem_color',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'features' => 'array',
            'keywords' => 'array',
            'in_stock' => 'boolean',
            'featured' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('sort_order')->orderBy('price');
    }
}
