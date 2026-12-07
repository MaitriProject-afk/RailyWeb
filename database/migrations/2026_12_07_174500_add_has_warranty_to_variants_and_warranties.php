<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_variants', function (Blueprint $table) {
            $table->boolean('has_warranty')->default(true)->after('duration_days');
        });

        Schema::table('warranties', function (Blueprint $table) {
            $table->boolean('has_warranty')->default(true)->after('account_info');
            $table->date('expires_at')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('warranties', function (Blueprint $table) {
            $table->dropColumn('has_warranty');
            $table->date('expires_at')->nullable(false)->change();
        });

        Schema::table('product_variants', function (Blueprint $table) {
            $table->dropColumn('has_warranty');
        });
    }
};
