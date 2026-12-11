<?php

use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\StorefrontController;
use Illuminate\Support\Facades\Route;

// Public Storefront & SEO Routes
Route::get('/', [StorefrontController::class, 'index'])->name('home');
Route::get('/produk/{product:slug}', [StorefrontController::class, 'showProduct'])->name('products.show');
Route::post('/orders', [StorefrontController::class, 'storeOrder'])->name('orders.store');
Route::get('/sitemap.xml', [StorefrontController::class, 'sitemap'])->name('sitemap');

// Hidden Admin Authentication (no public links, noindex/nofollow)
Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AdminAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AdminAuthController::class, 'login'])->name('login.submit');

    Route::middleware(['auth', 'admin'])->group(function () {
        Route::post('/logout', [AdminAuthController::class, 'logout'])->name('logout');
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::post('/products', [AdminDashboardController::class, 'storeProduct'])->name('products.store');
        Route::post('/products/{product}', [AdminDashboardController::class, 'updateProduct'])->name('products.update');
        Route::delete('/products/{product}', [AdminDashboardController::class, 'destroyProduct'])->name('products.destroy');
        Route::patch('/products/{product}/toggle-stock', [AdminDashboardController::class, 'toggleStock'])->name('products.toggle-stock');
        Route::patch('/products/{product}/toggle-featured', [AdminDashboardController::class, 'toggleFeatured'])->name('products.toggle-featured');

        Route::post('/categories', [AdminDashboardController::class, 'storeCategory'])->name('categories.store');
        Route::delete('/categories/{category}', [AdminDashboardController::class, 'destroyCategory'])->name('categories.destroy');

        Route::post('/settings', [AdminDashboardController::class, 'updateSettings'])->name('settings.update');
        Route::post('/promo-popup', [AdminDashboardController::class, 'updatePromoPopup'])->name('promo-popup.update');

        Route::patch('/orders/{order}/status', [AdminDashboardController::class, 'updateOrderStatus'])->name('orders.status');

        Route::post('/warranties', [AdminDashboardController::class, 'storeWarranty'])->name('warranties.store');
        Route::post('/warranties/{warranty}', [AdminDashboardController::class, 'updateWarranty'])->name('warranties.update');
        Route::post('/warranties/{warranty}/claim', [AdminDashboardController::class, 'claimWarranty'])->name('warranties.claim');
        Route::delete('/warranties/{warranty}', [AdminDashboardController::class, 'destroyWarranty'])->name('warranties.destroy');
    });
});
