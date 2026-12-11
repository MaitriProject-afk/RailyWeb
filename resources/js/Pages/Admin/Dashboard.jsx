import { Head, router, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import AdminPromoPopupTab from '../../components/AdminPromoPopupTab';
import AdminWarrantiesTab from '../../components/AdminWarrantiesTab';
import {
    CheckIcon,
    CloseIcon,
    CrownIcon,
    GridIcon,
    SearchIcon,
    ShieldCheckIcon,
    TrashIcon,
    WhatsAppIcon,
} from '../../components/Icons';
import { formatRupiah } from '../../data/catalog';

const EMPTY_VARIANT = {
    label: '1 Bulan (Sharing)',
    duration: '1 Bulan',
    duration_days: 30,
    has_warranty: true,
    type: 'Sharing',
    price: 20000,
    note: '',
};

export default function AdminDashboard({
    categories,
    products,
    warranties = [],
    warrantyStats = {},
    settings,
    availableLogos,
}) {
    const { flash } = usePage().props;
    const [activeTab, setActiveTab] = useState('products'); // products | warranties | categories | settings
    const [warrantyModalTrigger, setWarrantyModalTrigger] = useState(0);
    const [productSearch, setProductSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all | ready | out | featured
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    // Product Create/Edit form
    const productForm = useForm({
        category_id: categories[0]?.id || '',
        name: '',
        short_info: '',
        description: '',
        features_text: '',
        warranty: 'Full Garansi',
        keywords_text: '',
        in_stock: true,
        featured: false,
        monogram: '',
        logo_path: '',
        logo_file: null,
        emblem_bg: '#18181B',
        emblem_color: '#FFFFFF',
        variants: [{ ...EMPTY_VARIANT }],
    });

    // Category form
    const categoryForm = useForm({ name: '' });

    // Store & SEO Settings form
    const settingsForm = useForm({
        store_name: settings.store_name || 'Raily Store',
        tagline: settings.tagline || '',
        whatsapp_number: settings.whatsapp_number || '',
        whatsapp_display: settings.whatsapp_display || '',
        operating_hours: settings.operating_hours || '',
        site_url: settings.site_url || 'https://railystore.web.id',
        seo_title: settings.seo_title || 'Raily Store - Pusat Akun Premium Murah',
        seo_description: settings.seo_description || '',
    });

    const openCreateModal = () => {
        setEditingProduct(null);
        productForm.setData({
            category_id: categories[0]?.id || '',
            name: '',
            short_info: '',
            description: '',
            features_text: '',
            warranty: 'Full Garansi',
            keywords_text: '',
            in_stock: true,
            featured: false,
            monogram: '',
            logo_path: '',
            logo_file: null,
            emblem_bg: '#18181B',
            emblem_color: '#FFFFFF',
            variants: [{ ...EMPTY_VARIANT }],
        });
        productForm.clearErrors();
        setModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        productForm.setData({
            category_id: product.category_id,
            name: product.name,
            short_info: product.short_info,
            description: product.description,
            features_text: (product.features || []).join('\n'),
            warranty: product.warranty || 'Full Garansi',
            keywords_text: (product.keywords || []).join(', '),
            in_stock: Boolean(product.in_stock),
            featured: Boolean(product.featured),
            monogram: product.monogram || '',
            logo_path: product.logo_path || '',
            logo_file: null,
            emblem_bg: product.emblem_bg || '#18181B',
            emblem_color: product.emblem_color || '#FFFFFF',
            variants:
                product.variants && product.variants.length > 0
                    ? product.variants.map((v) => ({
                          label: v.label,
                          duration: v.duration,
                          duration_days: v.duration_days ?? 30,
                          has_warranty: v.has_warranty !== false,
                          type: v.type,
                          price: v.price,
                          note: v.note || '',
                      }))
                    : [{ ...EMPTY_VARIANT }],
        });
        productForm.clearErrors();
        setModalOpen(true);
    };

    const submitProduct = (e) => {
        e.preventDefault();
        const features = productForm.data.features_text
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
        const keywords = productForm.data.keywords_text
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

        const url = editingProduct
            ? `/admin/products/${editingProduct.id}`
            : '/admin/products';

        productForm.transform((data) => ({
            ...data,
            features,
            keywords,
        }));

        productForm.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setModalOpen(false);
                setEditingProduct(null);
            },
        });
    };

    const updateVariantField = (idx, field, value) => {
        const next = [...productForm.data.variants];
        next[idx] = { ...next[idx], [field]: value };
        productForm.setData('variants', next);
    };

    const addVariantRow = () => {
        productForm.setData('variants', [...productForm.data.variants, { ...EMPTY_VARIANT }]);
    };

    const removeVariantRow = (idx) => {
        if (productForm.data.variants.length <= 1) return;
        productForm.setData(
            'variants',
            productForm.data.variants.filter((_, i) => i !== idx),
        );
    };

    // Derived metrics
    const readyCount = products.filter((p) => p.in_stock).length;
    const outCount = products.length - readyCount;
    const featuredCount = products.filter((p) => p.featured).length;
    const totalVariants = products.reduce((sum, p) => sum + (p.variants?.length || 0), 0);
    const readyPercent = products.length > 0 ? Math.round((readyCount / products.length) * 100) : 0;

    const filteredProducts = useMemo(() => {
        const q = productSearch.trim().toLowerCase();
        return products.filter((p) => {
            if (categoryFilter !== 'all' && String(p.category_id) !== String(categoryFilter)) {
                return false;
            }
            if (statusFilter === 'ready' && !p.in_stock) return false;
            if (statusFilter === 'out' && p.in_stock) return false;
            if (statusFilter === 'featured' && !p.featured) return false;
            if (!q) return true;
            return (
                p.name.toLowerCase().includes(q) ||
                (p.category?.name || '').toLowerCase().includes(q) ||
                (p.short_info || '').toLowerCase().includes(q)
            );
        });
    }, [products, productSearch, statusFilter, categoryFilter]);

    const normalizedWaPreview = useMemo(() => {
        const digits = String(settingsForm.data.whatsapp_number || '').replace(/\D+/g, '');
        return digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    }, [settingsForm.data.whatsapp_number]);

    const previewMinPrice = useMemo(() => {
        const prices = productForm.data.variants
            .map((v) => Number(v.price) || 0)
            .filter((n) => n > 0);
        return prices.length > 0 ? Math.min(...prices) : 0;
    }, [productForm.data.variants]);

    const navItems = [
        { id: 'products', label: 'Produk & Stok', count: products.length, icon: GridIcon },
        {
            id: 'warranties',
            label: 'Garansi & Penjualan',
            count: warrantyStats.activeCount || 0,
            icon: ShieldCheckIcon,
        },
        {
            id: 'popup',
            label: 'Pop-up Promo',
            count: settings.popup_enabled === '1' ? 'ON' : null,
            icon: CrownIcon,
        },
        { id: 'categories', label: 'Kategori', count: categories.length, icon: GridIcon },
        { id: 'settings', label: 'WhatsApp & SEO', count: null, icon: WhatsAppIcon },
    ];

    return (
        <>
            <Head title="Admin Dashboard - Raily Store" />

            <div className="min-h-screen bg-canvas text-ink lg:flex">
                {/* DESKTOP LEFT SIDEBAR */}
                <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r-2 lg:border-ink lg:bg-surface lg:p-5">
                    <div>
                        {/* Brand Identity Card */}
                        <div className="flex items-center gap-3 rounded-[16px] border-2 border-ink bg-canvas p-3 shadow-[3px_3px_0_#4A1D2B]">
                            <img
                                src="/images/raily-logo.jpg"
                                alt="Logo Raily Store"
                                width="44"
                                height="44"
                                className="h-11 w-11 rounded-full border-2 border-ink object-cover"
                            />
                            <div className="min-w-0">
                                <p className="font-display truncate text-lg font-bold text-ink">
                                    {settings.store_name || 'Raily Store'}
                                </p>
                                <span className="inline-flex items-center gap-1 rounded-full border border-ink/25 bg-accent-gold px-2 py-0.5 text-[10px] font-bold text-ink">
                                    Admin Panel
                                </span>
                            </div>
                        </div>

                        {/* Sidebar Navigation */}
                        <nav aria-label="Navigasi admin" className="mt-6 space-y-2">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveTab(item.id)}
                                        className={`flex min-h-[48px] w-full items-center justify-between rounded-[14px] border-2 px-3.5 text-sm font-bold transition-all ${
                                            isActive
                                                ? 'border-ink bg-brand-pink text-ink shadow-[3px_3px_0_#4A1D2B]'
                                                : 'border-transparent bg-transparent text-ink-muted hover:border-ink/25 hover:bg-canvas hover:text-ink'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <Icon className="h-4 w-4 shrink-0" />
                                            <span>{item.label}</span>
                                        </span>
                                        {item.count !== null && (
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                                                    isActive
                                                        ? 'border border-ink bg-surface text-ink'
                                                        : 'bg-blush text-ink'
                                                }`}
                                            >
                                                {item.count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Active WhatsApp Quick Status */}
                        <div className="mt-6 rounded-[16px] border-2 border-dashed border-ink/25 bg-canvas p-3.5">
                            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                                <WhatsAppIcon className="h-3.5 w-3.5 text-[#165B33]" />
                                WhatsApp Order Aktif
                            </span>
                            <p className="mt-1 text-sm font-bold tabular-nums text-ink">
                                {settings.whatsapp_display || settings.whatsapp_number}
                            </p>
                            <button
                                type="button"
                                onClick={() => setActiveTab('settings')}
                                className="mt-2 text-xs font-bold text-cta underline underline-offset-2 hover:text-cta-hover"
                            >
                                Ubah nomor WA
                            </button>
                        </div>
                    </div>

                    {/* Sidebar Footer Actions */}
                    <div className="space-y-2 border-t-2 border-ink/15 pt-4">
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="sticker-btn flex min-h-[42px] w-full items-center justify-center rounded-[12px] bg-canvas px-3 text-xs font-bold text-ink hover:bg-blush"
                        >
                            Buka Toko Live
                        </a>
                        <button
                            type="button"
                            onClick={() => router.post('/admin/logout')}
                            className="flex min-h-[40px] w-full items-center justify-center rounded-[12px] border-2 border-transparent px-3 text-xs font-bold text-ink-muted hover:border-[#9E1C36]/30 hover:bg-[#FDE8EC] hover:text-[#9E1C36]"
                        >
                            Keluar dari Admin
                        </button>
                    </div>
                </aside>

                {/* MAIN WORKSPACE */}
                <div className="flex-1 min-w-0">
                    {/* MOBILE TOP BAR (< lg) */}
                    <header className="sticky top-0 z-30 border-b-2 border-ink bg-surface lg:hidden">
                        <div className="flex items-center justify-between gap-3 px-4 py-3">
                            <div className="flex items-center gap-2.5">
                                <img
                                    src="/images/raily-logo.jpg"
                                    alt="Logo Raily Store"
                                    width="38"
                                    height="38"
                                    className="h-9 w-9 rounded-full border-2 border-ink object-cover"
                                />
                                <div>
                                    <p className="font-display text-base font-bold leading-tight text-ink">
                                        Admin Raily Store
                                    </p>
                                    <p className="text-[11px] font-medium text-ink-muted">
                                        WA: {settings.whatsapp_display}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="sticker-btn inline-flex min-h-[38px] items-center rounded-[10px] bg-canvas px-3 text-xs font-bold text-ink"
                                >
                                    Toko
                                </a>
                                <button
                                    type="button"
                                    onClick={() => router.post('/admin/logout')}
                                    className="sticker-btn inline-flex min-h-[38px] items-center rounded-[10px] bg-[#FDE8EC] px-3 text-xs font-bold text-[#9E1C36]"
                                >
                                    Keluar
                                </button>
                            </div>
                        </div>

                        {/* Mobile Tab Pills */}
                        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-ink/15 bg-canvas/80 px-4 py-2">
                            {navItems.map((item) => {
                                const isActive = activeTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveTab(item.id)}
                                        className={`min-h-[38px] shrink-0 rounded-full border-2 border-ink px-3.5 text-xs font-bold ${
                                            isActive
                                                ? 'bg-brand-pink text-ink shadow-[2px_2px_0_#4A1D2B]'
                                                : 'bg-surface text-ink-muted'
                                        }`}
                                    >
                                        {item.label}
                                        {item.count !== null ? ` (${item.count})` : ''}
                                    </button>
                                );
                            })}
                        </div>
                    </header>

                    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
                        {/* Page Top Header */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <span className="inline-block rounded-[8px] border border-ink/25 bg-blush px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink">
                                    {settings.site_url || 'https://railystore.web.id'}
                                </span>
                                <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                                    {activeTab === 'products'
                                        ? 'Kelola Produk & Stok'
                                        : activeTab === 'warranties'
                                          ? 'Pencatatan Garansi & Penjualan'
                                          : activeTab === 'popup'
                                            ? 'Pop-up Promo & Flash Sale'
                                            : activeTab === 'categories'
                                              ? 'Kategori Layanan'
                                              : 'Pengaturan WhatsApp & SEO'}
                                </h1>
                                <p className="mt-1 text-sm text-ink-muted">
                                    {activeTab === 'products'
                                        ? 'Atur daftar aplikasi premium, pilihan durasi harga, dan status stok secara instan.'
                                        : activeTab === 'warranties'
                                          ? 'Catat order WhatsApp manual, pantau sisa hari garansi, kirim struk & follow-up perpanjangan.'
                                          : activeTab === 'popup'
                                            ? 'Buat notifikasi pop-up custom (gambar + teks, gambar saja, atau teks saja) saat pengunjung membuka toko.'
                                            : activeTab === 'categories'
                                              ? 'Kelompokkan layanan agar pembeli mudah mencari produk di Android maupun PC.'
                                              : 'Ubah nomor WhatsApp order dan pratinjau tampilan toko di hasil pencarian Google.'}
                                </p>
                            </div>

                            {activeTab === 'products' && (
                                <button
                                    type="button"
                                    onClick={openCreateModal}
                                    className="sticker-btn gold-shimmer inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-[12px] bg-cta px-5 text-sm font-bold text-white hover:bg-cta-hover"
                                >
                                    + Tambah Produk
                                </button>
                            )}

                            {activeTab === 'warranties' && (
                                <button
                                    type="button"
                                    onClick={() => setWarrantyModalTrigger((n) => n + 1)}
                                    className="sticker-btn gold-shimmer inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-[12px] bg-cta px-5 text-sm font-bold text-white hover:bg-cta-hover"
                                >
                                    + Catat Pembelian
                                </button>
                            )}
                        </div>

                        {/* Flash Banners */}
                        <AnimatePresence>
                            {flash?.success && (
                                <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    role="status"
                                    className="mt-5 flex items-center gap-2.5 rounded-[14px] border-2 border-[#165B33] bg-[#E6F6EC] px-4 py-3 text-sm font-bold text-[#165B33]"
                                >
                                    <CheckIcon className="h-4 w-4 shrink-0" />
                                    <span>{flash.success}</span>
                                </motion.div>
                            )}
                            {flash?.error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    role="alert"
                                    className="mt-5 rounded-[14px] border-2 border-[#9E1C36] bg-[#FDE8EC] px-4 py-3 text-sm font-bold text-[#9E1C36]"
                                >
                                    {flash.error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* ==================== TAB 1: PRODUCTS & STOCK ==================== */}
                        {activeTab === 'products' && (
                            <div className="mt-6 space-y-6">
                                {/* KPI Summary Cards */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <div className="sticker-card rounded-[20px] p-5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                                                Total Katalog
                                            </span>
                                            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border-2 border-ink bg-blush text-ink">
                                                <GridIcon className="h-4 w-4" />
                                            </span>
                                        </div>
                                        <p className="font-display mt-2 text-3xl font-bold tabular-nums text-ink">
                                            {products.length}{' '}
                                            <span className="text-sm font-semibold text-ink-muted">
                                                layanan
                                            </span>
                                        </p>
                                        <p className="mt-1 text-xs font-medium text-ink-muted">
                                            Total <strong className="text-ink tabular-nums">{totalVariants}</strong>{' '}
                                            pilihan durasi &amp; harga
                                        </p>
                                    </div>

                                    <div className="sticker-card rounded-[20px] p-5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                                                Ketersediaan Stok
                                            </span>
                                            <span className="rounded-[8px] border-2 border-[#165B33] bg-[#E6F6EC] px-2 py-0.5 text-xs font-bold tabular-nums text-[#165B33]">
                                                {readyPercent}% Ready
                                            </span>
                                        </div>
                                        <p className="font-display mt-2 text-3xl font-bold tabular-nums text-[#165B33]">
                                            {readyCount}{' '}
                                            <span className="text-sm font-semibold text-ink-muted">
                                                / {products.length}
                                            </span>
                                        </p>
                                        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border border-ink bg-canvas">
                                            <div
                                                className="h-full rounded-full bg-[#165B33] transition-all duration-300"
                                                style={{ width: `${readyPercent}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="sticker-card rounded-[20px] p-5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                                                Favorit &amp; Perlu Restock
                                            </span>
                                            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border-2 border-ink bg-accent-gold text-ink">
                                                <CrownIcon className="h-4 w-4 text-accent-gold" />
                                            </span>
                                        </div>
                                        <div className="mt-2 flex items-baseline gap-4">
                                            <div>
                                                <span className="font-display text-3xl font-bold tabular-nums text-ink">
                                                    {featuredCount}
                                                </span>
                                                <span className="ml-1 text-xs font-semibold text-ink-muted">
                                                    Favorit
                                                </span>
                                            </div>
                                            <span className="text-ink/25">|</span>
                                            <div>
                                                <span className="font-display text-3xl font-bold tabular-nums text-[#9E1C36]">
                                                    {outCount}
                                                </span>
                                                <span className="ml-1 text-xs font-semibold text-ink-muted">
                                                    Habis
                                                </span>
                                            </div>
                                        </div>
                                        <p className="mt-1 text-xs font-medium text-ink-muted">
                                            Klik toggle stok di kartu untuk update langsung
                                        </p>
                                    </div>
                                </div>

                                {/* Search + Status Filter + Category Filter Bar */}
                                <div className="sticker-card flex flex-col gap-3 rounded-[20px] p-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="relative flex-1">
                                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                                        <input
                                            type="text"
                                            value={productSearch}
                                            onChange={(e) => setProductSearch(e.target.value)}
                                            placeholder="Cari nama produk atau deskripsi..."
                                            className="min-h-[42px] w-full rounded-[12px] border-2 border-ink bg-canvas pr-4 pl-10 text-sm font-medium text-ink placeholder:text-ink-muted/70 focus:outline-none"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {[
                                            { id: 'all', label: 'Semua' },
                                            { id: 'ready', label: `Ready (${readyCount})` },
                                            { id: 'out', label: `Habis (${outCount})` },
                                            { id: 'featured', label: `Favorit (${featuredCount})` },
                                        ].map((st) => (
                                            <button
                                                key={st.id}
                                                type="button"
                                                onClick={() => setStatusFilter(st.id)}
                                                className={`min-h-[38px] rounded-[10px] border-2 px-3 text-xs font-bold transition-colors ${
                                                    statusFilter === st.id
                                                        ? 'border-ink bg-brand-pink text-ink shadow-[2px_2px_0_#4A1D2B]'
                                                        : 'border-ink/25 bg-canvas text-ink-muted hover:border-ink hover:text-ink'
                                                }`}
                                            >
                                                {st.label}
                                            </button>
                                        ))}

                                        <select
                                            aria-label="Filter kategori"
                                            value={categoryFilter}
                                            onChange={(e) => setCategoryFilter(e.target.value)}
                                            className="min-h-[38px] rounded-[10px] border-2 border-ink bg-canvas px-3 text-xs font-bold text-ink"
                                        >
                                            <option value="all">Semua Kategori</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Rich Product List Cards */}
                                {filteredProducts.length === 0 ? (
                                    <div className="sticker-card rounded-[20px] p-10 text-center">
                                        <p className="font-display text-lg font-bold text-ink">
                                            Tidak ada produk yang cocok
                                        </p>
                                        <p className="mt-1 text-sm text-ink-muted">
                                            Coba ubah filter status atau kata kunci pencarian.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setProductSearch('');
                                                setStatusFilter('all');
                                                setCategoryFilter('all');
                                            }}
                                            className="sticker-btn mt-4 min-h-[42px] rounded-[12px] bg-blush px-4 text-xs font-bold text-ink"
                                        >
                                            Reset Filter
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                        {filteredProducts.map((product) => (
                                            <article
                                                key={product.id}
                                                className={`sticker-card flex flex-col justify-between rounded-[20px] p-5 transition-all ${
                                                    !product.in_stock ? 'opacity-90' : ''
                                                }`}
                                            >
                                                <div>
                                                    {/* Top Row */}
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex min-w-0 flex-1 items-start gap-3.5">
                                                            <div
                                                                className="font-display flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-2 border-ink p-1.5 text-sm font-bold shadow-[2px_2px_0_#4A1D2B]"
                                                                style={{
                                                                    backgroundColor: product.emblem_bg,
                                                                    color: product.emblem_color,
                                                                }}
                                                            >
                                                                {product.logo_path ? (
                                                                    <img
                                                                        src={product.logo_path}
                                                                        alt={product.name}
                                                                        className="h-full w-full object-contain"
                                                                    />
                                                                ) : (
                                                                    product.monogram
                                                                )}
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <h2 className="font-display text-lg font-bold leading-snug text-ink">
                                                                        {product.name}
                                                                    </h2>
                                                                    <span className="rounded-[6px] border border-ink/25 bg-canvas px-2 py-0.5 text-[11px] font-bold text-ink-muted">
                                                                        {product.category?.name}
                                                                    </span>
                                                                </div>
                                                                <p className="mt-0.5 text-xs text-ink-muted">
                                                                    {product.short_info}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Inline Variants Price Pills */}
                                                    <div className="mt-4 flex flex-wrap gap-1.5">
                                                        {(product.variants || []).map((v) => (
                                                            <span
                                                                key={v.id}
                                                                className="inline-flex items-center gap-1.5 rounded-[10px] border border-ink/25 bg-canvas px-2.5 py-1 text-xs"
                                                            >
                                                                <span className="font-semibold text-ink-muted">
                                                                    {v.label}:
                                                                </span>
                                                                <strong className="font-bold tabular-nums text-ink">
                                                                    {formatRupiah(v.price)}
                                                                </strong>
                                                                {v.has_warranty === false && (
                                                                    <span className="rounded bg-blush px-1.5 py-0.5 text-[10px] font-bold text-ink-muted">
                                                                        No Garansi
                                                                    </span>
                                                                )}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Bottom Controls */}
                                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/15 pt-4">
                                                    <div className="flex items-center gap-2">
                                                        {/* Tactile Stock Switch */}
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                router.patch(
                                                                    `/admin/products/${product.id}/toggle-stock`,
                                                                    {},
                                                                    { preserveScroll: true },
                                                                )
                                                            }
                                                            className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border-2 px-3 text-xs font-bold transition-colors ${
                                                                product.in_stock
                                                                    ? 'border-[#165B33] bg-[#E6F6EC] text-[#165B33]'
                                                                    : 'border-[#9E1C36] bg-[#FDE8EC] text-[#9E1C36]'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`h-2.5 w-2.5 rounded-full ${
                                                                    product.in_stock
                                                                        ? 'bg-[#165B33]'
                                                                        : 'bg-[#9E1C36]'
                                                                }`}
                                                            />
                                                            <span>
                                                                {product.in_stock ? 'Ready Stock' : 'Stok Habis'}
                                                            </span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                router.patch(
                                                                    `/admin/products/${product.id}/toggle-featured`,
                                                                    {},
                                                                    { preserveScroll: true },
                                                                )
                                                            }
                                                            className={`inline-flex min-h-[38px] items-center gap-1 rounded-full border-2 px-3 text-xs font-bold transition-colors ${
                                                                product.featured
                                                                    ? 'border-ink bg-accent-gold text-ink'
                                                                    : 'border-ink/20 bg-canvas text-ink-muted hover:border-ink'
                                                            }`}
                                                        >
                                                            <CrownIcon className="h-3.5 w-3.5 text-accent-gold" />
                                                            <span>{product.featured ? 'Favorit' : 'Set Favorit'}</span>
                                                        </button>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(product)}
                                                            className="sticker-btn min-h-[38px] rounded-[10px] bg-surface px-4 text-xs font-bold text-ink hover:bg-blush"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (
                                                                    window.confirm(
                                                                        `Hapus produk "${product.name}" secara permanen?`,
                                                                    )
                                                                ) {
                                                                    router.delete(
                                                                        `/admin/products/${product.id}`,
                                                                        { preserveScroll: true },
                                                                    );
                                                                }
                                                            }}
                                                            aria-label={`Hapus ${product.name}`}
                                                            className="sticker-btn inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[10px] bg-[#FDE8EC] text-[#9E1C36]"
                                                        >
                                                            <TrashIcon className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ==================== TAB: WARRANTIES & SALES ==================== */}
                        {activeTab === 'warranties' && (
                            <AdminWarrantiesTab
                                warranties={warranties}
                                warrantyStats={warrantyStats}
                                products={products}
                                storeName={settings.store_name || 'Raily Store'}
                                siteUrl={settings.site_url || 'https://railystore.web.id'}
                                openTrigger={warrantyModalTrigger}
                            />
                        )}

                        {/* ==================== TAB: PROMO POPUP ==================== */}
                        {activeTab === 'popup' && <AdminPromoPopupTab settings={settings} />}

                        {/* ==================== TAB 2: CATEGORIES ==================== */}
                        {activeTab === 'categories' && (
                            <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        categoryForm.post('/admin/categories', {
                                            preserveScroll: true,
                                            onSuccess: () => categoryForm.reset(),
                                        });
                                    }}
                                    className="sticker-card rounded-[22px] p-6 lg:col-span-5"
                                >
                                    <h2 className="font-display text-xl font-bold text-ink">
                                        Tambah Kategori Baru
                                    </h2>
                                    <p className="mt-1 text-xs text-ink-muted">
                                        Kategori baru langsung muncul di sidebar PC dan tombol Kategori Android.
                                    </p>

                                    <div className="mt-4">
                                        <label
                                            htmlFor="new-category-name"
                                            className="block text-xs font-bold uppercase tracking-wide text-ink"
                                        >
                                            Nama Kategori
                                        </label>
                                        <input
                                            id="new-category-name"
                                            type="text"
                                            required
                                            value={categoryForm.data.name}
                                            onChange={(e) => categoryForm.setData('name', e.target.value)}
                                            placeholder="Contoh: Gaming & Top Up"
                                            className="mt-1.5 min-h-[46px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                                        />
                                        {categoryForm.errors.name && (
                                            <p className="mt-1 text-xs font-bold text-[#9E1C36]">
                                                {categoryForm.errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={categoryForm.processing}
                                        className="sticker-btn mt-4 min-h-[46px] w-full rounded-[12px] bg-cta px-4 text-sm font-bold text-white hover:bg-cta-hover"
                                    >
                                        + Simpan Kategori
                                    </button>
                                </form>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                                    {categories.map((cat) => (
                                        <div
                                            key={cat.id}
                                            className="sticker-card flex items-center justify-between rounded-[18px] p-4"
                                        >
                                            <div>
                                                <p className="font-display text-lg font-bold text-ink">
                                                    {cat.name}
                                                </p>
                                                <p className="mt-0.5 text-xs font-medium text-ink-muted">
                                                    /{cat.slug} ·{' '}
                                                    <strong className="text-ink tabular-nums">
                                                        {cat.products_count} produk
                                                    </strong>
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                disabled={cat.products_count > 0}
                                                title={
                                                    cat.products_count > 0
                                                        ? 'Kosongkan produk di kategori ini dulu'
                                                        : 'Hapus kategori'
                                                }
                                                onClick={() => {
                                                    if (window.confirm(`Hapus kategori "${cat.name}"?`)) {
                                                        router.delete(`/admin/categories/${cat.id}`, {
                                                            preserveScroll: true,
                                                        });
                                                    }
                                                }}
                                                className="sticker-btn min-h-[38px] rounded-[10px] bg-[#FDE8EC] px-3 text-xs font-bold text-[#9E1C36] disabled:opacity-40"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ==================== TAB 3: WHATSAPP & SEO SETTINGS ==================== */}
                        {activeTab === 'settings' && (
                            <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        settingsForm.post('/admin/settings', { preserveScroll: true });
                                    }}
                                    className="sticker-card space-y-6 rounded-[22px] p-6 lg:col-span-7"
                                >
                                    <div>
                                        <h2 className="font-display text-lg font-bold text-ink">
                                            Kontak WhatsApp &amp; Info Toko
                                        </h2>
                                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label
                                                    htmlFor="set-wa"
                                                    className="block text-xs font-bold uppercase text-ink"
                                                >
                                                    Nomor WhatsApp Order
                                                </label>
                                                <input
                                                    id="set-wa"
                                                    type="text"
                                                    required
                                                    value={settingsForm.data.whatsapp_number}
                                                    onChange={(e) =>
                                                        settingsForm.setData('whatsapp_number', e.target.value)
                                                    }
                                                    placeholder="081234567890 atau 62812..."
                                                    className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-semibold text-ink"
                                                />
                                                <p className="mt-1 text-[11px] text-ink-muted">
                                                    Format 08... otomatis diubah menjadi 62...
                                                </p>
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="set-wa-display"
                                                    className="block text-xs font-bold uppercase text-ink"
                                                >
                                                    Tampilan Nomor di Footer
                                                </label>
                                                <input
                                                    id="set-wa-display"
                                                    type="text"
                                                    required
                                                    value={settingsForm.data.whatsapp_display}
                                                    onChange={(e) =>
                                                        settingsForm.setData('whatsapp_display', e.target.value)
                                                    }
                                                    placeholder="0812-3456-7890"
                                                    className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="set-store-name"
                                                    className="block text-xs font-bold uppercase text-ink"
                                                >
                                                    Nama Toko
                                                </label>
                                                <input
                                                    id="set-store-name"
                                                    type="text"
                                                    required
                                                    value={settingsForm.data.store_name}
                                                    onChange={(e) =>
                                                        settingsForm.setData('store_name', e.target.value)
                                                    }
                                                    className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="set-hours"
                                                    className="block text-xs font-bold uppercase text-ink"
                                                >
                                                    Jam Operasional
                                                </label>
                                                <input
                                                    id="set-hours"
                                                    type="text"
                                                    required
                                                    value={settingsForm.data.operating_hours}
                                                    onChange={(e) =>
                                                        settingsForm.setData('operating_hours', e.target.value)
                                                    }
                                                    className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-4">
                                            <label
                                                htmlFor="set-tagline"
                                                className="block text-xs font-bold uppercase text-ink"
                                            >
                                                Tagline Toko
                                            </label>
                                            <input
                                                id="set-tagline"
                                                type="text"
                                                required
                                                value={settingsForm.data.tagline}
                                                onChange={(e) => settingsForm.setData('tagline', e.target.value)}
                                                className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                                            />
                                        </div>
                                    </div>

                                    <div className="border-t-2 border-dashed border-ink/20 pt-5">
                                        <h2 className="font-display text-lg font-bold text-ink">
                                            Optimasi SEO Google
                                        </h2>
                                        <div className="mt-4 space-y-4">
                                            <div>
                                                <label
                                                    htmlFor="set-site-url"
                                                    className="block text-xs font-bold uppercase text-ink"
                                                >
                                                    Domain Resmi (Canonical &amp; Sitemap)
                                                </label>
                                                <input
                                                    id="set-site-url"
                                                    type="url"
                                                    required
                                                    value={settingsForm.data.site_url}
                                                    onChange={(e) =>
                                                        settingsForm.setData('site_url', e.target.value)
                                                    }
                                                    className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="set-seo-title"
                                                    className="block text-xs font-bold uppercase text-ink"
                                                >
                                                    Judul Google SEO (Title Tag)
                                                </label>
                                                <input
                                                    id="set-seo-title"
                                                    type="text"
                                                    required
                                                    value={settingsForm.data.seo_title}
                                                    onChange={(e) =>
                                                        settingsForm.setData('seo_title', e.target.value)
                                                    }
                                                    className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3.5 text-sm font-medium text-ink"
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="set-seo-desc"
                                                    className="block text-xs font-bold uppercase text-ink"
                                                >
                                                    Meta Description Google
                                                </label>
                                                <textarea
                                                    id="set-seo-desc"
                                                    rows="3"
                                                    required
                                                    value={settingsForm.data.seo_description}
                                                    onChange={(e) =>
                                                        settingsForm.setData('seo_description', e.target.value)
                                                    }
                                                    className="mt-1.5 w-full rounded-[12px] border-2 border-ink bg-canvas p-3 text-sm font-medium text-ink"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={settingsForm.processing}
                                        className="sticker-btn gold-shimmer min-h-[48px] w-full rounded-[12px] bg-cta px-6 text-sm font-bold text-white hover:bg-cta-hover disabled:opacity-60 sm:w-auto"
                                    >
                                        {settingsForm.processing ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
                                    </button>
                                </form>

                                {/* RIGHT: LIVE GOOGLE SEO PREVIEW + WHATSAPP LINK TESTER */}
                                <div className="space-y-5 lg:sticky lg:top-8 lg:col-span-5">
                                    {/* Live Google Search Result Preview */}
                                    <div className="sticker-card rounded-[22px] p-5">
                                        <span className="inline-block rounded-[8px] border border-ink/25 bg-accent-gold px-2.5 py-0.5 text-[11px] font-bold uppercase text-ink">
                                            Live Preview Google Search
                                        </span>

                                        <div className="mt-4 rounded-[14px] border-2 border-ink/15 bg-white p-4">
                                            <div className="flex items-center gap-2.5">
                                                <img
                                                    src="/images/raily-logo.jpg"
                                                    alt="Favicon preview"
                                                    width="26"
                                                    height="26"
                                                    className="h-6.5 w-6.5 rounded-full border border-ink/20 object-cover"
                                                />
                                                <div className="leading-tight">
                                                    <p className="text-xs font-bold text-ink">
                                                        {settingsForm.data.store_name || 'Raily Store'}
                                                    </p>
                                                    <p className="text-[11px] text-ink-muted">
                                                        {settingsForm.data.site_url || 'https://railystore.web.id'}
                                                    </p>
                                                </div>
                                            </div>
                                            <p className="mt-2 text-base font-bold leading-snug text-[#1A0DAB]">
                                                {settingsForm.data.seo_title ||
                                                    'Raily Store - Pusat Akun Premium Murah'}
                                            </p>
                                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#4D5156]">
                                                {settingsForm.data.seo_description}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Live WhatsApp Tester Card */}
                                    <div className="sticker-card rounded-[22px] bg-blush/50 p-5">
                                        <h3 className="font-display text-base font-bold text-ink">
                                            Tes Tautan WhatsApp
                                        </h3>
                                        <p className="mt-1 text-xs text-ink-muted">
                                            Pastikan nomor WA yang dimasukkan membuka chat ke admin yang benar:
                                        </p>
                                        <p className="mt-2 truncate rounded-[10px] border border-ink/25 bg-surface px-3 py-2 font-mono text-xs text-ink">
                                            https://wa.me/{normalizedWaPreview || '...'}
                                        </p>
                                        <a
                                            href={`https://wa.me/${normalizedWaPreview}?text=${encodeURIComponent(
                                                'Halo Raily Store! Ini tes koneksi WhatsApp dari Admin Panel.',
                                            )}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="sticker-btn mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[12px] bg-surface px-4 text-xs font-bold text-ink hover:bg-brand-pink"
                                        >
                                            <WhatsAppIcon className="h-4 w-4" />
                                            <span>Tes Buka Chat WhatsApp</span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* ==================== CREATE / EDIT PRODUCT MODAL ==================== */}
            {modalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="admin-product-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-3 backdrop-blur-[2px] sm:p-6"
                >
                    <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border-2 border-ink bg-canvas shadow-[6px_6px_0_#4A1D2B]">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b-2 border-ink bg-surface px-5 py-4">
                            <div>
                                <h2 id="admin-product-modal-title" className="font-display text-xl font-bold text-ink">
                                    {editingProduct ? `Edit: ${editingProduct.name}` : 'Tambah Produk Baru'}
                                </h2>
                                <p className="text-xs text-ink-muted">
                                    Atur deskripsi, logo, dan daftar durasi harga (1, 2, 3 bulan, dll.)
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                aria-label="Tutup form produk"
                                className="sticker-btn inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-canvas text-ink"
                            >
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitProduct} className="space-y-5 overflow-y-auto px-5 py-5">
                            {/* Live Mini Preview Strip */}
                            <div className="flex items-center justify-between gap-3 rounded-[16px] border-2 border-ink bg-surface p-3.5 shadow-[3px_3px_0_#4A1D2B]">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="font-display flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border-2 border-ink p-1.5 text-sm font-bold"
                                        style={{
                                            backgroundColor: productForm.data.emblem_bg,
                                            color: productForm.data.emblem_color,
                                        }}
                                    >
                                        {productForm.data.logo_path ? (
                                            <img
                                                src={productForm.data.logo_path}
                                                alt="Preview logo"
                                                className="h-full w-full object-contain"
                                            />
                                        ) : (
                                            productForm.data.monogram || 'RS'
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-display text-base font-bold text-ink">
                                            {productForm.data.name || 'Nama Produk'}
                                        </p>
                                        <p className="text-xs text-ink-muted">
                                            {productForm.data.short_info || 'Info singkat 1 baris'}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block text-[10px] font-bold uppercase text-ink-muted">
                                        Mulai dari
                                    </span>
                                    <span className="font-display text-lg font-bold tabular-nums text-ink">
                                        {formatRupiah(previewMinPrice)}
                                    </span>
                                </div>
                            </div>

                            {/* Basic Info */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Nama Produk *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={productForm.data.name}
                                        onChange={(e) => productForm.setData('name', e.target.value)}
                                        placeholder="Contoh: Netflix Premium UHD 4K"
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Kategori *
                                    </label>
                                    <select
                                        required
                                        value={productForm.data.category_id}
                                        onChange={(e) =>
                                            productForm.setData('category_id', Number(e.target.value))
                                        }
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm font-bold"
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Info Singkat (1 baris) *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={productForm.data.short_info}
                                        onChange={(e) => productForm.setData('short_info', e.target.value)}
                                        placeholder="4K UHD · Profil PIN · Garansi penuh"
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Label Garansi *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={productForm.data.warranty}
                                        onChange={(e) => productForm.setData('warranty', e.target.value)}
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-ink">
                                    Deskripsi Produk *
                                </label>
                                <textarea
                                    rows="3"
                                    required
                                    value={productForm.data.description}
                                    onChange={(e) => productForm.setData('description', e.target.value)}
                                    className="mt-1 w-full rounded-[10px] border-2 border-ink bg-surface p-3 text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Poin Fitur (1 baris per poin)
                                    </label>
                                    <textarea
                                        rows="3"
                                        value={productForm.data.features_text}
                                        onChange={(e) => productForm.setData('features_text', e.target.value)}
                                        placeholder="Bebas iklan&#10;Full garansi"
                                        className="mt-1 w-full rounded-[10px] border-2 border-ink bg-surface p-2.5 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Keyword Pencarian (pisah koma)
                                    </label>
                                    <textarea
                                        rows="3"
                                        value={productForm.data.keywords_text}
                                        onChange={(e) => productForm.setData('keywords_text', e.target.value)}
                                        placeholder="film, nonton, drakor, netflix"
                                        className="mt-1 w-full rounded-[10px] border-2 border-ink bg-surface p-2.5 text-xs"
                                    />
                                </div>
                            </div>

                            {/* Visual Logo Picker Grid */}
                            <div className="rounded-[16px] border-2 border-ink/25 bg-surface p-4">
                                <span className="block text-xs font-bold uppercase text-ink">
                                    Pilih Logo Aplikasi (atau Upload Baru)
                                </span>

                                <div className="mt-2.5 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => productForm.setData('logo_path', '')}
                                        className={`flex h-11 items-center rounded-[10px] border-2 px-3 text-xs font-bold ${
                                            !productForm.data.logo_path
                                                ? 'border-ink bg-brand-pink text-ink shadow-[2px_2px_0_#4A1D2B]'
                                                : 'border-ink/20 bg-canvas text-ink-muted'
                                        }`}
                                    >
                                        Teks
                                    </button>
                                    {availableLogos.map((path) => {
                                        const isPicked = productForm.data.logo_path === path;
                                        return (
                                            <button
                                                key={path}
                                                type="button"
                                                title={path.replace('/images/logos/', '')}
                                                onClick={() => productForm.setData('logo_path', path)}
                                                className={`flex h-11 w-11 items-center justify-center rounded-[10px] border-2 bg-[#18181B]/10 p-1.5 transition-all ${
                                                    isPicked
                                                        ? 'border-ink bg-accent-gold shadow-[2px_2px_0_#4A1D2B]'
                                                        : 'border-ink/20 hover:border-ink'
                                                }`}
                                            >
                                                <img
                                                    src={path}
                                                    alt={path.replace('/images/logos/', '')}
                                                    className="h-full w-full object-contain"
                                                />
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-ink/15 pt-3 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-[11px] font-bold uppercase text-ink-muted">
                                            Upload Logo Baru (SVG / PNG)
                                        </label>
                                        <input
                                            type="file"
                                            accept=".svg,.png,.jpg,.jpeg,.webp"
                                            onChange={(e) =>
                                                productForm.setData('logo_file', e.target.files?.[0] || null)
                                            }
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <label className="text-xs font-bold text-ink">
                                            BG Logo:
                                            <input
                                                type="color"
                                                value={productForm.data.emblem_bg}
                                                onChange={(e) => productForm.setData('emblem_bg', e.target.value)}
                                                className="ml-1.5 h-7 w-9 rounded border border-ink align-middle"
                                            />
                                        </label>
                                        <label className="flex items-center gap-1.5 text-xs font-bold text-ink">
                                            <input
                                                type="checkbox"
                                                checked={productForm.data.in_stock}
                                                onChange={(e) => productForm.setData('in_stock', e.target.checked)}
                                                className="h-4 w-4 accent-cta"
                                            />
                                            Ready
                                        </label>
                                        <label className="flex items-center gap-1.5 text-xs font-bold text-ink">
                                            <input
                                                type="checkbox"
                                                checked={productForm.data.featured}
                                                onChange={(e) => productForm.setData('featured', e.target.checked)}
                                                className="h-4 w-4 accent-cta"
                                            />
                                            Favorit
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Multi-Duration Price Variants */}
                            <div className="rounded-[16px] border-2 border-ink bg-surface p-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-display text-sm font-bold text-ink">
                                        Pilihan Durasi &amp; Harga *
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={addVariantRow}
                                        className="sticker-btn rounded-[8px] bg-blush px-3 py-1 text-xs font-bold text-ink"
                                    >
                                        + Tambah Varian
                                    </button>
                                </div>

                                <div className="mt-3 space-y-2.5">
                                    {productForm.data.variants.map((variant, idx) => (
                                        <div
                                            key={idx}
                                            className="space-y-2 rounded-[12px] border border-ink/25 bg-canvas p-2.5"
                                        >
                                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-12">
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Label (1 Bulan)"
                                                    value={variant.label}
                                                    onChange={(e) => updateVariantField(idx, 'label', e.target.value)}
                                                    className="col-span-2 rounded-lg border border-ink bg-surface px-2.5 py-1.5 text-xs sm:col-span-3"
                                                />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Durasi (1 Bulan)"
                                                    value={variant.duration}
                                                    onChange={(e) =>
                                                        updateVariantField(idx, 'duration', e.target.value)
                                                    }
                                                    className="rounded-lg border border-ink bg-surface px-2.5 py-1.5 text-xs sm:col-span-2"
                                                />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Tipe"
                                                    value={variant.type}
                                                    onChange={(e) => updateVariantField(idx, 'type', e.target.value)}
                                                    className="rounded-lg border border-ink bg-surface px-2.5 py-1.5 text-xs sm:col-span-2"
                                                />
                                                <input
                                                    type="number"
                                                    required
                                                    min="0"
                                                    placeholder="Harga Rp"
                                                    value={variant.price}
                                                    onChange={(e) =>
                                                        updateVariantField(idx, 'price', Number(e.target.value))
                                                    }
                                                    className="rounded-lg border border-ink bg-surface px-2.5 py-1.5 text-xs font-bold tabular-nums sm:col-span-2"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Catatan singkat"
                                                    value={variant.note}
                                                    onChange={(e) => updateVariantField(idx, 'note', e.target.value)}
                                                    className="rounded-lg border border-ink bg-surface px-2.5 py-1.5 text-xs sm:col-span-2"
                                                />
                                                <button
                                                    type="button"
                                                    disabled={productForm.data.variants.length <= 1}
                                                    onClick={() => removeVariantRow(idx)}
                                                    aria-label="Hapus varian"
                                                    className="inline-flex items-center justify-center rounded-lg border border-[#9E1C36] bg-[#FDE8EC] px-2 py-1.5 text-xs font-bold text-[#9E1C36] disabled:opacity-40 sm:col-span-1"
                                                >
                                                    ×
                                                </button>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-2 text-xs">
                                                <label className="inline-flex items-center gap-1.5 font-bold text-ink">
                                                    <input
                                                        type="checkbox"
                                                        checked={variant.has_warranty !== false}
                                                        onChange={(e) => {
                                                            const checked = e.target.checked;
                                                            const next = [...productForm.data.variants];
                                                            next[idx] = {
                                                                ...next[idx],
                                                                has_warranty: checked,
                                                                duration_days: checked
                                                                    ? next[idx].duration_days || 30
                                                                    : 0,
                                                            };
                                                            productForm.setData('variants', next);
                                                        }}
                                                        className="h-4 w-4 accent-cta"
                                                    />
                                                    <span>
                                                        {variant.has_warranty !== false
                                                            ? 'Bergaransi'
                                                            : 'No Garansi'}
                                                    </span>
                                                </label>

                                                {variant.has_warranty !== false ? (
                                                    <label className="inline-flex items-center gap-1.5 font-semibold text-ink-muted">
                                                        <span>Durasi garansi:</span>
                                                        <input
                                                            type="number"
                                                            required
                                                            min="1"
                                                            value={variant.duration_days || 30}
                                                            onChange={(e) =>
                                                                updateVariantField(
                                                                    idx,
                                                                    'duration_days',
                                                                    Number(e.target.value),
                                                                )
                                                            }
                                                            className="w-16 rounded-md border border-ink bg-accent-gold/30 px-2 py-0.5 text-center text-xs font-bold tabular-nums text-ink"
                                                        />
                                                        <span>hari</span>
                                                    </label>
                                                ) : (
                                                    <span className="rounded bg-blush px-2 py-0.5 text-[11px] font-bold text-ink-muted">
                                                        Varian ini tampil &amp; dicatat sebagai No Garansi
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="sticker-btn min-h-[44px] rounded-[12px] bg-surface px-4 text-sm font-bold text-ink"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={productForm.processing}
                                    className="sticker-btn gold-shimmer min-h-[44px] rounded-[12px] bg-cta px-6 text-sm font-bold text-white hover:bg-cta-hover disabled:opacity-60"
                                >
                                    {productForm.processing
                                        ? 'Menyimpan...'
                                        : editingProduct
                                          ? 'Simpan Perubahan'
                                          : 'Tambah Produk'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
