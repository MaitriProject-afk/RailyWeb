<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_variants', function (Blueprint $table) {
            $table->unsignedInteger('duration_days')->default(30)->after('duration');
        });

        // Backfill duration_days for existing variants based on duration text
        $variants = DB::table('product_variants')->select('id', 'duration')->get();
        foreach ($variants as $variant) {
            $text = strtolower((string) $variant->duration);
            $days = 30;
            if (preg_match('/(\d+)\s*tahun/', $text, $m)) {
                $days = (int) $m[1] * 365;
            } elseif (preg_match('/(\d+)\s*bulan/', $text, $m)) {
                $days = (int) $m[1] * 30;
            } elseif (preg_match('/(\d+)\s*minggu/', $text, $m)) {
                $days = (int) $m[1] * 7;
            } elseif (preg_match('/(\d+)\s*hari/', $text, $m)) {
                $days = (int) $m[1];
            }
            DB::table('product_variants')->where('id', $variant->id)->update(['duration_days' => $days]);
        }

        Schema::create('warranties', function (Blueprint $table) {
            $table->id();
            $table->string('warranty_code')->unique();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('product_variant_id')->nullable()->constrained()->nullOnDelete();
            $table->string('product_name');
            $table->string('variant_label');
            $table->string('variant_type')->nullable();
            $table->unsignedInteger('price');
            $table->string('customer_name');
            $table->string('customer_whatsapp');
            $table->text('account_info')->nullable();
            $table->date('purchased_at');
            $table->date('expires_at');
            $table->unsignedSmallInteger('claim_count')->default(0);
            $table->json('claim_history')->nullable();
            $table->text('note')->nullable();
            $table->timestamps();

            $table->index(['expires_at', 'purchased_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('warranties');

        Schema::table('product_variants', function (Blueprint $table) {
            $table->dropColumn('duration_days');
        });
    }
};
