import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES as FALLBACK_CATEGORIES, PRODUCTS as FALLBACK_PRODUCTS } from '../data/catalog';
import { CloseIcon, GridIcon, SearchIcon } from './Icons';
import ProductCard from './ProductCard';

export default function CatalogSection({
    categories = FALLBACK_CATEGORIES,
    products = FALLBACK_PRODUCTS,
    searchQuery,
    onSearchChange,
    onOpenDetail,
    onQuickAdd,
}) {
    const [activeCategory, setActiveCategory] = useState('all');
    const [onlyReady, setOnlyReady] = useState(false);
    const [sortBy, setSortBy] = useState('featured');
    const [categorySheetOpen, setCategorySheetOpen] = useState(false);
    const searchInputRef = useRef(null);

    // Keyboard shortcut "/" on desktop to jump straight to search
    useEffect(() => {
        const onKeyDown = (e) => {
            if (
                e.key === '/' &&
                document.activeElement?.tagName !== 'INPUT' &&
                document.activeElement?.tagName !== 'TEXTAREA' &&
                document.activeElement?.tagName !== 'SELECT'
            ) {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
            if (e.key === 'Escape' && categorySheetOpen) {
                setCategorySheetOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [categorySheetOpen]);

    // Count products per category
    const categoryCounts = useMemo(() => {
        const counts = { all: products.length };
        for (const prod of products) {
            counts[prod.category] = (counts[prod.category] || 0) + 1;
        }
        return counts;
    }, [products]);

    // Filter + Search (including smart keywords) + Sort
    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const list = products.filter((product) => {
            if (activeCategory !== 'all' && product.category !== activeCategory) {
                return false;
            }
            if (onlyReady && !product.inStock) {
                return false;
            }
            if (!q) return true;

            const inName = product.name.toLowerCase().includes(q);
            const inDesc = product.description.toLowerCase().includes(q);
            const inKeywords = (product.keywords || []).some((kw) => kw.toLowerCase().includes(q));
            const inCategory = product.category.toLowerCase().includes(q);
            return inName || inDesc || inKeywords || inCategory;
        });

        const sorted = [...list];
        if (sortBy === 'cheapest') {
            sorted.sort(
                (a, b) => (a.variants?.[0]?.price || 0) - (b.variants?.[0]?.price || 0),
            );
        } else if (sortBy === 'name') {
            sorted.sort((a, b) => a.name.localeCompare(b.name, 'id'));
        } else {
            sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.inStock) - Number(a.inStock));
        }

        return sorted;
    }, [products, activeCategory, onlyReady, searchQuery, sortBy]);

    const resetFilters = () => {
        setActiveCategory('all');
        setOnlyReady(false);
        setSortBy('featured');
        onSearchChange('');
    };

    return (
        <section id="katalog" className="py-12 sm:py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h2
                            className="font-display font-bold tracking-tight text-ink"
                            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', lineHeight: 1.15 }}
                        >
                            Katalog Akun Premium
                        </h2>
                        <p className="mt-1.5 text-sm text-ink-muted sm:text-base">
                            Pilih kategori atau ketik aplikasi yang dicari. Tap paket durasi di kartu
                            untuk cek harga langsung.
                        </p>
                    </div>
                    <p className="text-sm font-bold text-ink">
                        Menampilkan <span className="tabular-nums text-cta">{filteredProducts.length}</span>{' '}
                        dari {products.length} layanan
                    </p>
                </div>

                {/* MOBILE / TABLET STICKY SEARCH + KATEGORI BUTTON (< lg) */}
                <div className="sticky top-[68px] z-30 -mx-4 mt-6 border-b-2 border-ink bg-canvas/95 px-4 py-2.5 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:hidden">
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <label htmlFor="mobile-catalog-search" className="sr-only">
                                Cari produk katalog
                            </label>
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                            <input
                                id="mobile-catalog-search"
                                type="text"
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                placeholder="Cari Netflix, lagu, desain..."
                                className="min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-surface pr-9 pl-9 text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => onSearchChange('')}
                                    aria-label="Hapus pencarian"
                                    className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-blush hover:text-ink"
                                >
                                    <CloseIcon className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setCategorySheetOpen(true)}
                            className="sticker-btn inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[12px] bg-surface px-3 text-xs font-bold text-ink hover:bg-blush"
                        >
                            <GridIcon className="h-4 w-4" />
                            <span>Kategori</span>
                        </button>
                    </div>
                </div>

                {/* MOBILE / TABLET HORIZONTAL CATEGORY PILLS (non-sticky, scrolls naturally) */}
                <div className="no-scrollbar -mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:hidden">
                    {categories.map((cat) => {
                        const isActive = activeCategory === cat.id;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setActiveCategory(cat.id)}
                                className={`relative min-h-[38px] shrink-0 rounded-full border-2 border-ink px-3.5 text-xs font-bold transition-colors ${
                                    isActive
                                        ? 'text-ink'
                                        : 'bg-surface text-ink-muted hover:bg-blush hover:text-ink'
                                }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="active-mobile-cat"
                                        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                                        className="absolute inset-0 -z-10 rounded-full bg-brand-pink shadow-[2px_2px_0_#4A1D2B]"
                                    />
                                )}
                                <span className="relative z-10">{cat.label}</span>
                                <span className="relative z-10 ml-1.5 opacity-75 tabular-nums">
                                    ({categoryCounts[cat.id] || 0})
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* MAIN CATALOG LAYOUT: DESKTOP LEFT SIDEBAR + PRODUCT GRID */}
                <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:mt-8 lg:grid-cols-12">
                    {/* Desktop Sticky Left Sidebar (>= lg) */}
                    <aside
                        aria-label="Filter kategori produk"
                        className="hidden lg:sticky lg:top-[92px] lg:col-span-3 lg:block"
                    >
                        <div className="sticker-card rounded-[20px] p-4">
                            <h3 className="font-display text-base font-bold text-ink">
                                Kategori Layanan
                            </h3>
                            <ul className="mt-3 space-y-1.5">
                                {categories.map((cat) => {
                                    const isActive = activeCategory === cat.id;
                                    return (
                                        <li key={cat.id}>
                                            <button
                                                type="button"
                                                onClick={() => setActiveCategory(cat.id)}
                                                className={`relative flex min-h-[44px] w-full items-center justify-between rounded-[12px] border-2 px-3 text-left text-sm font-bold transition-colors ${
                                                    isActive
                                                        ? 'border-ink text-ink'
                                                        : 'border-transparent bg-transparent text-ink-muted hover:border-ink/25 hover:bg-canvas hover:text-ink'
                                                }`}
                                            >
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="active-desktop-cat"
                                                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                                                        className="absolute inset-0 -z-10 rounded-[10px] bg-brand-pink shadow-[3px_3px_0_#4A1D2B]"
                                                    />
                                                )}
                                                <span className="relative z-10">{cat.label}</span>
                                                <span
                                                    className={`relative z-10 rounded-full px-2 py-0.5 text-xs tabular-nums ${
                                                        isActive
                                                            ? 'border border-ink bg-surface text-ink'
                                                            : 'bg-blush text-ink'
                                                    }`}
                                                >
                                                    {categoryCounts[cat.id] || 0}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>

                            {/* Ready Stock Switch */}
                            <div className="mt-5 border-t-2 border-dashed border-ink/20 pt-4">
                                <label
                                    htmlFor="desktop-ready-toggle"
                                    className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-bold text-ink"
                                >
                                    <span>Hanya Ready Stock</span>
                                    <input
                                        id="desktop-ready-toggle"
                                        type="checkbox"
                                        checked={onlyReady}
                                        onChange={(e) => setOnlyReady(e.target.checked)}
                                        className="h-5 w-5 rounded border-2 border-ink accent-cta"
                                    />
                                </label>
                            </div>
                        </div>
                    </aside>

                    {/* Right Area: Desktop Controls + Product Grid */}
                    <div className="lg:col-span-9">
                        {/* Desktop Search + Sort Bar & Mobile Sort/Ready Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            {/* Desktop Search Input */}
                            <div className="relative hidden flex-1 lg:block">
                                <label htmlFor="desktop-catalog-search" className="sr-only">
                                    Cari aplikasi premium
                                </label>
                                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-ink-muted" />
                                <input
                                    ref={searchInputRef}
                                    id="desktop-catalog-search"
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => onSearchChange(e.target.value)}
                                    placeholder='Cari nama aplikasi atau keyword (contoh: "film", "lagu", "desain")... tekan /'
                                    className="min-h-[46px] w-full rounded-[12px] border-2 border-ink bg-surface pr-10 pl-11 text-sm font-medium text-ink shadow-[3px_3px_0_#4A1D2B] placeholder:text-ink-muted/75 focus:outline-none"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => onSearchChange('')}
                                        aria-label="Hapus pencarian"
                                        className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-blush hover:text-ink"
                                    >
                                        <CloseIcon className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            {/* Mobile Ready Stock Toggle */}
                            <label
                                htmlFor="mobile-ready-toggle"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-[12px] border-2 border-ink bg-surface px-3 text-xs font-bold text-ink lg:hidden"
                            >
                                <input
                                    id="mobile-ready-toggle"
                                    type="checkbox"
                                    checked={onlyReady}
                                    onChange={(e) => setOnlyReady(e.target.checked)}
                                    className="h-4 w-4 accent-cta"
                                />
                                <span>Ready Stock</span>
                            </label>

                            {/* Sort Select */}
                            <div className="flex items-center gap-2">
                                <label htmlFor="catalog-sort" className="text-xs font-bold text-ink-muted sm:text-sm">
                                    Urutkan:
                                </label>
                                <select
                                    id="catalog-sort"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="min-h-[44px] rounded-[12px] border-2 border-ink bg-surface px-3 text-xs font-bold text-ink shadow-[2px_2px_0_#4A1D2B] sm:text-sm"
                                >
                                    <option value="featured">Rekomendasi</option>
                                    <option value="cheapest">Harga Termurah</option>
                                    <option value="name">Nama A - Z</option>
                                </select>
                            </div>
                        </div>

                        {/* Product Grid or Empty State */}
                        {filteredProducts.length > 0 ? (
                            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-2">
                                <AnimatePresence mode="popLayout">
                                    {filteredProducts.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            onOpenDetail={onOpenDetail}
                                            onQuickAdd={onQuickAdd}
                                        />
                                    ))}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="sticker-card mt-6 rounded-[20px] p-8 text-center">
                                <p className="font-display text-xl font-bold text-ink">
                                    Produk tidak ditemukan
                                </p>
                                <p className="mt-2 text-sm text-ink-muted">
                                    Tidak ada layanan yang cocok dengan filter atau kata kunci{' '}
                                    {searchQuery ? `"${searchQuery}"` : 'yang dipilih'}.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="sticker-btn mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[12px] bg-cta px-5 text-sm font-bold text-white hover:bg-cta-hover"
                                >
                                    Reset Semua Filter
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MOBILE "SEMUA KATEGORI" BOTTOM SHEET */}
            <AnimatePresence>
                {categorySheetOpen && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-sheet-title"
                        className="fixed inset-0 z-50 flex items-end justify-center lg:hidden"
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setCategorySheetOpen(false)}
                            className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
                        />
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                            className="relative z-10 w-full rounded-t-[24px] border-t-2 border-x-2 border-ink bg-canvas p-5 pb-8"
                        >
                            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink/25" />
                            <div className="flex items-center justify-between">
                                <h3 id="category-sheet-title" className="font-display text-xl font-bold text-ink">
                                    Pilih Kategori
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setCategorySheetOpen(false)}
                                    aria-label="Tutup daftar kategori"
                                    className="sticker-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] bg-surface text-ink"
                                >
                                    <CloseIcon className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-2.5">
                                {categories.map((cat) => {
                                    const isActive = activeCategory === cat.id;
                                    return (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            onClick={() => {
                                                setActiveCategory(cat.id);
                                                setCategorySheetOpen(false);
                                            }}
                                            className={`sticker-btn flex min-h-[52px] flex-col items-start justify-center rounded-[14px] px-3.5 py-2 text-left ${
                                                isActive
                                                    ? 'bg-brand-pink text-ink'
                                                    : 'bg-surface text-ink hover:bg-blush'
                                            }`}
                                        >
                                            <span className="text-sm font-bold">{cat.label}</span>
                                            <span className="text-xs font-medium text-ink-muted tabular-nums">
                                                {categoryCounts[cat.id] || 0} layanan
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </section>
    );
}
