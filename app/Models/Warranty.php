<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Warranty extends Model
{
    protected $fillable = [
        'warranty_code',
        'product_id',
        'product_variant_id',
        'product_name',
        'variant_label',
        'variant_type',
        'price',
        'customer_name',
        'customer_whatsapp',
        'account_info',
        'has_warranty',
        'purchased_at',
        'expires_at',
        'claim_count',
        'claim_history',
        'note',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'claim_count' => 'integer',
            'has_warranty' => 'boolean',
            'claim_history' => 'array',
            'purchased_at' => 'date:Y-m-d',
            'expires_at' => 'date:Y-m-d',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
