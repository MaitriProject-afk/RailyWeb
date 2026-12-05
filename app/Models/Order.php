<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_code',
        'customer_name',
        'customer_whatsapp',
        'payment_method',
        'note',
        'items',
        'total_amount',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'items' => 'array',
            'total_amount' => 'integer',
        ];
    }
}
