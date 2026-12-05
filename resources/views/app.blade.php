<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        @php
            $seoTitle = $seo['title'] ?? 'Raily Store - Pusat Akun Premium Murah';
            $seoDesc = $seo['description'] ?? 'Raily Store (railystore.web.id) adalah pusat akun premium murah, cepat, dan bergaransi: Netflix 4K, Spotify, Disney+, YouTube Premium, Canva Pro, CapCut, dan ChatGPT Plus.';
            $seoCanonical = $seo['canonical'] ?? 'https://railystore.web.id/';
            $seoImage = $seo['ogImage'] ?? 'https://railystore.web.id/images/raily-banner.jpg';
            $seoRobots = $seo['robots'] ?? 'index, follow, max-image-preview:large';
        @endphp
        <title inertia>{{ $seoTitle }}</title>
        <meta name="description" content="{{ $seoDesc }}" />
        <meta name="keywords" content="Raily Store, railystore.web.id, pusat akun premium murah, jual netflix murah, spotify premium murah, disney plus murah, youtube premium murah, canva pro murah, capcut pro, chatgpt plus, akun premium bergaransi" />
        <meta name="robots" content="{{ $seoRobots }}" />
        <meta name="theme-color" content="#FFF5E8" />
        <link rel="canonical" href="{{ $seoCanonical }}" />
        <link rel="icon" type="image/jpeg" href="/images/raily-logo.jpg" />
        <link rel="apple-touch-icon" href="/images/raily-logo.jpg" />

        <!-- Open Graph / Social SEO -->
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Raily Store" />
        <meta property="og:locale" content="id_ID" />
        <meta property="og:title" content="{{ $seoTitle }}" />
        <meta property="og:description" content="{{ $seoDesc }}" />
        <meta property="og:url" content="{{ $seoCanonical }}" />
        <meta property="og:image" content="{{ $seoImage }}" />
        <meta property="og:image:width" content="1584" />
        <meta property="og:image:height" content="672" />

        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="{{ $seoTitle }}" />
        <meta name="twitter:description" content="{{ $seoDesc }}" />
        <meta name="twitter:image" content="{{ $seoImage }}" />

        @if (! empty($seo['jsonLd']))
            <script type="application/ld+json">{!! json_encode($seo['jsonLd'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-canvas text-ink selection:bg-brand-pink/40 selection:text-ink">
        @inertia
    </body>
</html>
