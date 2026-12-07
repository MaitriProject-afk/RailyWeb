import { router, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { formatRupiah } from '../data/catalog';
import { generateReceiptImage } from '../utils/receiptGenerator';
import {
    CheckIcon,
    CloseIcon,
    CrownIcon,
    SearchIcon,
    ShieldCheckIcon,
    TrashIcon,
    WhatsAppIcon,
} from './Icons';

function getTodayYmd() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function addDaysYmd(ymd, days) {
    if (!ymd) return getTodayYmd();
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    dt.setDate(dt.getDate() + Number(days || 30));
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
}

function diffDaysFromToday(expiresYmd) {
    if (!expiresYmd) return 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = String(expiresYmd).slice(0, 10).split('-').map(Number);
    const exp = new Date(y, (m || 1) - 1, d || 1);
    exp.setHours(0, 0, 0, 0);
    return Math.round((exp.getTime() - today.getTime()) / 86400000);
}

function formatDateId(ymd) {
    if (!ymd) return '-';
    const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(dt);
}

function normalizeWa(phone) {
    const digits = String(phone || '').replace(/\D+/g, '');
    return digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
}

export default function AdminWarrantiesTab({
    warranties = [],
    warrantyStats = {},
    products = [],
    storeName = 'Raily Store',
    siteUrl = 'https://railystore.web.id',
    openTrigger = 0,
}) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all | active | soon | expired | claimed
    const [modalOpen, setModalOpen] = useState(false);
    const [editingWarranty, setEditingWarranty] = useState(null);
    const [claimTarget, setClaimTarget] = useState(null);
    const [receiptModal, setReceiptModal] = useState(null); // { warranty, dataUrl, blob, filename }
    const [receiptStatus, setReceiptStatus] = useState('');
    const [generatingReceiptId, setGeneratingReceiptId] = useState(null);

    const defaultProduct = products[0] || null;
    const defaultVariant = defaultProduct?.variants?.[0] || null;

    const form = useForm({
        product_id: defaultProduct?.id || '',
        product_variant_id: defaultVariant?.id || '',
        product_name: defaultProduct?.name || '',
        variant_label: defaultVariant?.label || '',
        variant_type: defaultVariant?.type || '',
        price: defaultVariant?.price || 0,
        customer_name: '',
        customer_whatsapp: '',
        account_info: '',
        has_warranty: defaultVariant ? defaultVariant.has_warranty !== false : true,
        purchased_at: getTodayYmd(),
        expires_at: addDaysYmd(getTodayYmd(), defaultVariant?.duration_days || 30),
        note: '',
    });

    const claimForm = useForm({
        new_account_info: '',
        claim_note: '',
    });

    // Open create modal when parent header button triggers it
    useMemo(() => {
        if (openTrigger > 0) {
            const prod = products[0] || null;
            const variant = prod?.variants?.[0] || null;
            const today = getTodayYmd();
            const hasW = variant ? variant.has_warranty !== false : true;
            setEditingWarranty(null);
            form.setData({
                product_id: prod?.id || '',
                product_variant_id: variant?.id || '',
                product_name: prod?.name || '',
                variant_label: variant?.label || '',
                variant_type: variant?.type || '',
                price: variant?.price || 0,
                customer_name: '',
                customer_whatsapp: '',
                account_info: '',
                has_warranty: hasW,
                purchased_at: today,
                expires_at: hasW ? addDaysYmd(today, variant?.duration_days || 30) : '',
                note: '',
            });
            form.clearErrors();
            setModalOpen(true);
        }
    }, [openTrigger]);

    const selectedProductObj = useMemo(
        () => products.find((p) => String(p.id) === String(form.data.product_id)) || null,
        [products, form.data.product_id],
    );

    const handleProductSelect = (productId) => {
        const prod = products.find((p) => String(p.id) === String(productId));
        if (!prod) {
            form.setData((prev) => ({
                ...prev,
                product_id: '',
                product_variant_id: '',
            }));
            return;
        }
        const firstVar = prod.variants?.[0] || null;
        const hasW = firstVar ? firstVar.has_warranty !== false : true;
        form.setData((prev) => ({
            ...prev,
            product_id: prod.id,
            product_variant_id: firstVar?.id || '',
            product_name: prod.name,
            variant_label: firstVar?.label || '',
            variant_type: firstVar?.type || '',
            price: firstVar?.price ?? prev.price,
            has_warranty: hasW,
            expires_at: hasW ? addDaysYmd(prev.purchased_at, firstVar?.duration_days || 30) : '',
        }));
    };

    const handleVariantSelect = (variantId) => {
        const variant = selectedProductObj?.variants?.find(
            (v) => String(v.id) === String(variantId),
        );
        if (!variant) return;
        const hasW = variant.has_warranty !== false;
        form.setData((prev) => ({
            ...prev,
            product_variant_id: variant.id,
            variant_label: variant.label,
            variant_type: variant.type || '',
            price: variant.price,
            has_warranty: hasW,
            expires_at: hasW ? addDaysYmd(prev.purchased_at, variant.duration_days || 30) : '',
        }));
    };

    const handlePurchaseDateChange = (newDate) => {
        const variant = selectedProductObj?.variants?.find(
            (v) => String(v.id) === String(form.data.product_variant_id),
        );
        const days = variant?.duration_days || 30;
        form.setData((prev) => ({
            ...prev,
            purchased_at: newDate,
            expires_at: prev.has_warranty ? addDaysYmd(newDate, days) : '',
        }));
    };

    const openEditModal = (w) => {
        setEditingWarranty(w);
        form.setData({
            product_id: w.product_id || '',
            product_variant_id: w.product_variant_id || '',
            product_name: w.product_name,
            variant_label: w.variant_label,
            variant_type: w.variant_type || '',
            price: w.price,
            customer_name: w.customer_name,
            customer_whatsapp: w.customer_whatsapp,
            account_info: w.account_info || '',
            has_warranty: w.has_warranty !== false,
            purchased_at: String(w.purchased_at).slice(0, 10),
            expires_at: w.expires_at ? String(w.expires_at).slice(0, 10) : '',
            note: w.note || '',
        });
        form.clearErrors();
        setModalOpen(true);
    };

    const handleSubmitWarranty = (e) => {
        e.preventDefault();
        const url = editingWarranty
            ? `/admin/warranties/${editingWarranty.id}`
            : '/admin/warranties';
        form.post(url, {
            preserveScroll: true,
            onSuccess: () => {
                setModalOpen(false);
                setEditingWarranty(null);
            },
        });
    };

    const openClaimModal = (w) => {
        setClaimTarget(w);
        claimForm.setData({
            new_account_info: w.account_info || '',
            claim_note: '',
        });
        claimForm.clearErrors();
    };

    const handleSubmitClaim = (e) => {
        e.preventDefault();
        if (!claimTarget) return;
        claimForm.post(`/admin/warranties/${claimTarget.id}/claim`, {
            preserveScroll: true,
            onSuccess: () => {
                setClaimTarget(null);
                claimForm.reset();
            },
        });
    };

    const enrichedWarranties = useMemo(() => {
        return warranties.map((w) => {
            if (w.has_warranty === false || !w.expires_at) {
                return { ...w, daysLeft: null, status: 'none' };
            }
            const daysLeft = diffDaysFromToday(w.expires_at);
            let status = 'active';
            if (daysLeft < 0) status = 'expired';
            else if (daysLeft <= 5) status = 'soon';
            return { ...w, daysLeft, status };
        });
    }, [warranties]);

    const filteredWarranties = useMemo(() => {
        const q = search.trim().toLowerCase();
        return enrichedWarranties.filter((w) => {
            if (statusFilter === 'active' && w.status !== 'active' && w.status !== 'soon') return false;
            if (statusFilter === 'soon' && w.status !== 'soon') return false;
            if (statusFilter === 'expired' && w.status !== 'expired') return false;
            if (statusFilter === 'none' && w.status !== 'none') return false;
            if (statusFilter === 'claimed' && (w.claim_count || 0) === 0) return false;
            if (!q) return true;
            return (
                w.warranty_code.toLowerCase().includes(q) ||
                w.customer_name.toLowerCase().includes(q) ||
                w.customer_whatsapp.toLowerCase().includes(q) ||
                w.product_name.toLowerCase().includes(q) ||
                w.variant_label.toLowerCase().includes(q) ||
                (w.account_info || '').toLowerCase().includes(q)
            );
        });
    }, [enrichedWarranties, search, statusFilter]);

    const buildReceiptText = (w) => {
        const accountLine = w.account_info ? `\n- Info Akun: ${w.account_info}` : '';
        if (w.has_warranty === false) {
            return `Halo kak ${w.customer_name}! Terima kasih sudah belanja di ${storeName}.\n\n*BUKTI PEMBELIAN RESMI*\n- Kode: ${w.warranty_code}\n- Produk: ${w.product_name}\n- Paket: ${w.variant_label}\n- Harga: ${formatRupiah(w.price)}${accountLine}\n- Tanggal Beli: ${formatDateId(w.purchased_at)}\n- Status Garansi: Tanpa Garansi (No Garansi)\n\nTerima kasih sudah berbelanja di ${storeName}!`;
        }
        return `Halo kak ${w.customer_name}! Terima kasih sudah belanja di ${storeName}.\n\n*BUKTI GARANSI RESMI*\n- Kode: ${w.warranty_code}\n- Produk: ${w.product_name}\n- Paket: ${w.variant_label}\n- Harga: ${formatRupiah(w.price)}${accountLine}\n- Tanggal Beli: ${formatDateId(w.purchased_at)}\n- Garansi Aktif s/d: ${formatDateId(w.expires_at)}\n\nSimpan struk & kode garansi di atas ya kak. Jika ada kendala selama masa aktif, langsung chat kami!`;
    };

    const buildReceiptUrl = (w) => {
        const wa = normalizeWa(w.customer_whatsapp);
        return `https://wa.me/${wa}?text=${encodeURIComponent(buildReceiptText(w))}`;
    };

    const handleOpenReceipt = async (w) => {
        setGeneratingReceiptId(w.id);
        setReceiptStatus('');
        try {
            const generated = await generateReceiptImage(w, storeName, siteUrl);
            setReceiptModal({ warranty: w, ...generated });
        } finally {
            setGeneratingReceiptId(null);
        }
    };

    const handleCopyAndOpenWa = async () => {
        if (!receiptModal) return;
        let copied = false;
        try {
            if (navigator.clipboard && window.ClipboardItem && receiptModal.blob) {
                await navigator.clipboard.write([
                    new window.ClipboardItem({ 'image/png': receiptModal.blob }),
                ]);
                copied = true;
                setReceiptStatus('Gambar struk tersalin! Di chat WhatsApp tinggal tekan Ctrl+V / Paste.');
            }
        } catch {
            copied = false;
        }
        if (!copied) {
            setReceiptStatus('Browser tidak mendukung copy gambar otomatis. Gunakan Download PNG lalu lampirkan di WA.');
        }
        window.open(buildReceiptUrl(receiptModal.warranty), '_blank', 'noopener,noreferrer');
    };

    const handleNativeShare = async () => {
        if (!receiptModal?.blob) return;
        const file = new File([receiptModal.blob], receiptModal.filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
                await navigator.share({
                    title: `Struk Garansi ${receiptModal.warranty.warranty_code}`,
                    text: buildReceiptText(receiptModal.warranty),
                    files: [file],
                });
                return;
            } catch {
                // User cancelled share sheet
                return;
            }
        }
        setReceiptStatus('Share langsung hanya didukung di browser HP. Di PC pakai tombol "Salin Gambar & Buka WA".');
    };

    const handleDownloadReceipt = () => {
        if (!receiptModal) return;
        const link = document.createElement('a');
        link.href = receiptModal.dataUrl;
        link.download = receiptModal.filename;
        link.click();
        setReceiptStatus(`File ${receiptModal.filename} berhasil diunduh.`);
    };

    const buildFollowUpUrl = (w) => {
        const wa = normalizeWa(w.customer_whatsapp);
        const msg =
            w.has_warranty === false
                ? `Halo kak ${w.customer_name}! Terima kasih sudah pernah order *${w.product_name} (${w.variant_label})* di ${storeName}. Kalau mau order lagi atau butuh paket premium lain, kabari kami ya kak!`
                : `Halo kak ${w.customer_name}! Sekadar mengingatkan paket *${w.product_name} (${w.variant_label})* dari ${storeName} ${
                      w.daysLeft < 0
                          ? `sudah berakhir pada ${formatDateId(w.expires_at)}`
                          : w.daysLeft === 0
                            ? 'berakhir hari ini'
                            : `akan berakhir ${w.daysLeft} hari lagi (${formatDateId(w.expires_at)})`
                  }.\n\nKalau mau perpanjang biar tetap lancar tanpa putus, balas pesan ini ya kak!`;
        return `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
    };

    return (
        <div className="mt-6 space-y-6">
            {/* 4 KPI Cards: Revenue + Warranty Status */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="sticker-card rounded-[20px] p-5">
                    <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                        Omzet Hari Ini
                    </span>
                    <p className="font-display mt-2 text-2xl font-bold tabular-nums text-ink">
                        {formatRupiah(warrantyStats.todayRevenue || 0)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-ink-muted">
                        <strong className="text-ink tabular-nums">{warrantyStats.todayCount || 0}</strong>{' '}
                        transaksi tercatat hari ini
                    </p>
                </div>

                <div className="sticker-card rounded-[20px] bg-blush/40 p-5">
                    <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                        Omzet Bulan Ini
                    </span>
                    <p className="font-display mt-2 text-2xl font-bold tabular-nums text-ink">
                        {formatRupiah(warrantyStats.monthRevenue || 0)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-ink-muted">
                        <strong className="text-ink tabular-nums">{warrantyStats.monthCount || 0}</strong>{' '}
                        transaksi bulan ini
                    </p>
                </div>

                <div className="sticker-card rounded-[20px] p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                            Garansi Aktif
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border-2 border-[#165B33] bg-[#E6F6EC] text-[#165B33]">
                            <ShieldCheckIcon className="h-4 w-4" />
                        </span>
                    </div>
                    <p className="font-display mt-2 text-3xl font-bold tabular-nums text-[#165B33]">
                        {warrantyStats.activeCount || 0}
                    </p>
                    <p className="mt-1 text-xs font-medium text-ink-muted">
                        Masih dalam masa garansi
                    </p>
                </div>

                <div className="sticker-card rounded-[20px] p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                            Segera Habis &amp; Expired
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border-2 border-ink bg-accent-gold text-ink">
                            <CrownIcon className="h-4 w-4 text-accent-gold" />
                        </span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-4">
                        <div>
                            <span className="font-display text-3xl font-bold tabular-nums text-[#8A5A00]">
                                {warrantyStats.expiringSoonCount || 0}
                            </span>
                            <span className="ml-1 text-xs font-semibold text-ink-muted">
                                &le;5 hr
                            </span>
                        </div>
                        <span className="text-ink/25">|</span>
                        <div>
                            <span className="font-display text-3xl font-bold tabular-nums text-[#9E1C36]">
                                {warrantyStats.expiredCount || 0}
                            </span>
                            <span className="ml-1 text-xs font-semibold text-ink-muted">
                                Expired
                            </span>
                        </div>
                    </div>
                    <p className="mt-1 text-xs font-medium text-ink-muted">
                        Siap di-follow up perpanjangan WA
                    </p>
                </div>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="sticker-card flex flex-col gap-3 rounded-[20px] p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari kode garansi, nama pembeli, no WA, produk, atau email akun..."
                        className="min-h-[42px] w-full rounded-[12px] border-2 border-ink bg-canvas pr-4 pl-10 text-sm font-medium text-ink placeholder:text-ink-muted/70 focus:outline-none"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {[
                        { id: 'all', label: `Semua (${enrichedWarranties.length})` },
                        { id: 'active', label: `Aktif (${warrantyStats.activeCount || 0})` },
                        { id: 'soon', label: `Segera Habis (${warrantyStats.expiringSoonCount || 0})` },
                        { id: 'expired', label: `Expired (${warrantyStats.expiredCount || 0})` },
                        { id: 'none', label: `No Garansi (${warrantyStats.noWarrantyCount || 0})` },
                        { id: 'claimed', label: 'Pernah Klaim' },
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
                </div>
            </div>

            {/* Warranty Records List */}
            {filteredWarranties.length === 0 ? (
                <div className="sticker-card rounded-[22px] p-10 text-center">
                    <p className="font-display text-xl font-bold text-ink">
                        {warranties.length === 0
                            ? 'Belum ada catatan pembelian & garansi'
                            : 'Tidak ada data garansi yang cocok'}
                    </p>
                    <p className="mt-1.5 text-sm text-ink-muted">
                        {warranties.length === 0
                            ? 'Klik "+ Catat Pembelian" di kanan atas setiap kali ada order masuk di WhatsApp.'
                            : 'Coba ubah kata kunci pencarian atau filter status.'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {filteredWarranties.map((w) => {
                        const statusMeta =
                            w.status === 'none'
                                ? {
                                      badge: 'No Garansi',
                                      cls: 'border-ink/40 bg-blush/70 text-ink-muted',
                                  }
                                : w.status === 'expired'
                                  ? {
                                        badge: `Expired · lewat ${Math.abs(w.daysLeft)} hr`,
                                        cls: 'border-[#9E1C36] bg-[#FDE8EC] text-[#9E1C36]',
                                    }
                                  : w.status === 'soon'
                                    ? {
                                          badge:
                                              w.daysLeft === 0
                                                  ? 'Habis Hari Ini'
                                                  : `Segera Habis · sisa ${w.daysLeft} hr`,
                                          cls: 'border-[#664500] bg-[#FFF3CD] text-[#664500]',
                                      }
                                    : {
                                          badge: `Aktif · sisa ${w.daysLeft} hr`,
                                          cls: 'border-[#165B33] bg-[#E6F6EC] text-[#165B33]',
                                      };

                        return (
                            <article
                                key={w.id}
                                className="sticker-card flex flex-col justify-between rounded-[20px] p-5"
                            >
                                <div>
                                    {/* Top Row: Warranty Code + Status + Claim Pill */}
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono rounded-[8px] border-2 border-ink bg-canvas px-2.5 py-0.5 text-xs font-bold text-ink">
                                                {w.warranty_code}
                                            </span>
                                            <span
                                                className={`rounded-[8px] border-2 px-2.5 py-0.5 text-xs font-bold ${statusMeta.cls}`}
                                            >
                                                {statusMeta.badge}
                                            </span>
                                            {w.claim_count > 0 && (
                                                <span className="rounded-[8px] border border-ink bg-accent-gold px-2 py-0.5 text-[11px] font-bold text-ink">
                                                    {w.claim_count}x Klaim
                                                </span>
                                            )}
                                        </div>

                                        <span className="font-display text-lg font-bold tabular-nums text-ink">
                                            {formatRupiah(w.price)}
                                        </span>
                                    </div>

                                    {/* Buyer & Product Details */}
                                    <div className="mt-3.5">
                                        <h3 className="font-display text-lg font-bold text-ink">
                                            {w.customer_name}{' '}
                                            <span className="font-sans text-sm font-semibold text-ink-muted">
                                                ({w.customer_whatsapp})
                                            </span>
                                        </h3>
                                        <p className="mt-1 text-sm font-bold text-cta">
                                            {w.product_name} · {w.variant_label}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-ink-muted">
                                            Beli: <strong className="text-ink">{formatDateId(w.purchased_at)}</strong>
                                            {w.has_warranty !== false && w.expires_at ? (
                                                <>
                                                    {' '}
                                                    &rarr; Garansi s/d:{' '}
                                                    <strong className="text-ink">{formatDateId(w.expires_at)}</strong>
                                                </>
                                            ) : (
                                                <span> · Tanpa layanan garansi</span>
                                            )}
                                        </p>
                                    </div>

                                    {/* Account Info Box */}
                                    {w.account_info && (
                                        <div className="mt-3 rounded-[12px] border border-ink/25 bg-canvas px-3 py-2 text-xs">
                                            <span className="block text-[10px] font-bold uppercase text-ink-muted">
                                                Info Akun yang Dikirim
                                            </span>
                                            <p className="mt-0.5 break-all font-mono font-semibold text-ink">
                                                {w.account_info}
                                            </p>
                                        </div>
                                    )}

                                    {w.note && (
                                        <p className="mt-2 text-xs text-ink-muted">
                                            Catatan: {w.note}
                                        </p>
                                    )}

                                    {/* Claim History */}
                                    {Array.isArray(w.claim_history) && w.claim_history.length > 0 && (
                                        <details className="mt-3 rounded-[12px] border border-ink/20 bg-blush/40 px-3 py-2 text-xs">
                                            <summary className="font-bold text-ink">
                                                Riwayat Klaim ({w.claim_history.length})
                                            </summary>
                                            <ul className="mt-2 space-y-1.5 text-ink-muted">
                                                {w.claim_history.map((h, i) => (
                                                    <li key={i} className="border-t border-ink/10 pt-1.5">
                                                        <strong className="text-ink">{h.claimed_at}:</strong>{' '}
                                                        {h.note}
                                                        {h.new_account_info && (
                                                            <span className="block font-mono text-[11px] text-ink">
                                                                Akun baru: {h.new_account_info}
                                                            </span>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        </details>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/15 pt-3.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            disabled={generatingReceiptId === w.id}
                                            onClick={() => handleOpenReceipt(w)}
                                            className="sticker-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] bg-blush px-3 text-xs font-bold text-ink hover:bg-brand-pink disabled:opacity-60"
                                        >
                                            <WhatsAppIcon className="h-3.5 w-3.5" />
                                            <span>
                                                {generatingReceiptId === w.id ? 'Membuat...' : 'Struk Gambar WA'}
                                            </span>
                                        </button>

                                        <a
                                            href={buildFollowUpUrl(w)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`sticker-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] px-3 text-xs font-bold ${
                                                w.status === 'soon' || w.status === 'expired'
                                                    ? 'bg-accent-gold text-ink'
                                                    : 'bg-canvas text-ink hover:bg-blush'
                                            }`}
                                        >
                                            <span>Follow-up</span>
                                        </a>

                                        {w.has_warranty !== false && (
                                            <button
                                                type="button"
                                                onClick={() => openClaimModal(w)}
                                                className="sticker-btn min-h-[38px] rounded-[10px] bg-surface px-3 text-xs font-bold text-ink hover:bg-blush"
                                            >
                                                Klaim / Ganti
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(w)}
                                            className="sticker-btn min-h-[38px] rounded-[10px] bg-canvas px-3 text-xs font-bold text-ink hover:bg-blush"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        `Hapus catatan garansi ${w.warranty_code}?`,
                                                    )
                                                ) {
                                                    router.delete(`/admin/warranties/${w.id}`, {
                                                        preserveScroll: true,
                                                    });
                                                }
                                            }}
                                            aria-label={`Hapus garansi ${w.warranty_code}`}
                                            className="sticker-btn inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[10px] bg-[#FDE8EC] text-[#9E1C36]"
                                        >
                                            <TrashIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* ==================== CREATE / EDIT WARRANTY MODAL ==================== */}
            {modalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="warranty-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-3 backdrop-blur-[2px] sm:p-6"
                >
                    <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[24px] border-2 border-ink bg-canvas shadow-[6px_6px_0_#4A1D2B]">
                        <div className="flex items-center justify-between border-b-2 border-ink bg-surface px-5 py-4">
                            <div>
                                <h2 id="warranty-modal-title" className="font-display text-xl font-bold text-ink">
                                    {editingWarranty
                                        ? `Edit Garansi: ${editingWarranty.warranty_code}`
                                        : 'Catat Pembelian & Garansi Baru'}
                                </h2>
                                <p className="text-xs text-ink-muted">
                                    Pilih produk &amp; varian, tanggal berakhir garansi otomatis terhitung.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                aria-label="Tutup form garansi"
                                className="sticker-btn inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-canvas text-ink"
                            >
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitWarranty} className="space-y-4 overflow-y-auto px-5 py-5">
                            {/* Product & Variant Auto-Picker */}
                            <div className="grid grid-cols-1 gap-3 rounded-[16px] border-2 border-ink/20 bg-surface p-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Pilih Produk Katalog
                                    </label>
                                    <select
                                        value={form.data.product_id}
                                        onChange={(e) => handleProductSelect(e.target.value)}
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm font-bold text-ink"
                                    >
                                        <option value="">-- Input Manual --</option>
                                        {products.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Pilih Varian Durasi
                                    </label>
                                    <select
                                        disabled={!selectedProductObj}
                                        value={form.data.product_variant_id}
                                        onChange={(e) => handleVariantSelect(e.target.value)}
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm font-bold text-ink disabled:opacity-50"
                                    >
                                        {selectedProductObj ? (
                                            selectedProductObj.variants.map((v) => (
                                                <option key={v.id} value={v.id}>
                                                    {v.label} (
                                                    {v.has_warranty === false
                                                        ? 'No Garansi'
                                                        : `${v.duration_days || 30} hr`}
                                                    ) - {formatRupiah(v.price)}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">Isi manual di bawah</option>
                                        )}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Nama Produk Tercatat *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.data.product_name}
                                        onChange={(e) => form.setData('product_name', e.target.value)}
                                        className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Label Varian *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.data.variant_label}
                                        onChange={(e) => form.setData('variant_label', e.target.value)}
                                        className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Buyer Info */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Nama Pembeli *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.data.customer_name}
                                        onChange={(e) => form.setData('customer_name', e.target.value)}
                                        placeholder="Contoh: Rina Sari"
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Nomor WhatsApp Pembeli *
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={form.data.customer_whatsapp}
                                        onChange={(e) => form.setData('customer_whatsapp', e.target.value)}
                                        placeholder="081234567890"
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Warranty Toggle */}
                            <div className="flex items-center justify-between rounded-[14px] border-2 border-ink/25 bg-surface px-4 py-3">
                                <div>
                                    <p className="text-xs font-bold uppercase text-ink">
                                        Status Garansi Transaksi
                                    </p>
                                    <p className="text-[11px] text-ink-muted">
                                        {form.data.has_warranty
                                            ? 'Tanggal berakhir garansi otomatis dihitung & struk bertanda BERGARANSI.'
                                            : 'Transaksi dicatat sebagai No Garansi (tetap masuk rekap omzet).'}
                                    </p>
                                </div>
                                <label className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-ink bg-canvas px-3 py-1.5 text-xs font-bold text-ink">
                                    <input
                                        type="checkbox"
                                        checked={form.data.has_warranty}
                                        onChange={(e) => {
                                            const checked = e.target.checked;
                                            const variant = selectedProductObj?.variants?.find(
                                                (v) => String(v.id) === String(form.data.product_variant_id),
                                            );
                                            form.setData((prev) => ({
                                                ...prev,
                                                has_warranty: checked,
                                                expires_at: checked
                                                    ? addDaysYmd(prev.purchased_at, variant?.duration_days || 30)
                                                    : '',
                                            }));
                                        }}
                                        className="h-4 w-4 accent-cta"
                                    />
                                    <span>{form.data.has_warranty ? 'Bergaransi' : 'No Garansi'}</span>
                                </label>
                            </div>

                            {/* Dates & Price */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Tanggal Beli *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={form.data.purchased_at}
                                        onChange={(e) => handlePurchaseDateChange(e.target.value)}
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm font-semibold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        {form.data.has_warranty ? 'Garansi Berakhir *' : 'Garansi'}
                                    </label>
                                    {form.data.has_warranty ? (
                                        <input
                                            type="date"
                                            required
                                            value={form.data.expires_at}
                                            onChange={(e) => form.setData('expires_at', e.target.value)}
                                            className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-accent-gold/30 px-3 text-sm font-bold text-ink"
                                        />
                                    ) : (
                                        <div className="mt-1 flex min-h-[42px] items-center rounded-[10px] border-2 border-dashed border-ink/30 bg-blush/40 px-3 text-xs font-bold text-ink-muted">
                                            Tanpa Garansi
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-ink">
                                        Harga Deal (Rp) *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={form.data.price}
                                        onChange={(e) => form.setData('price', Number(e.target.value))}
                                        className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 text-sm font-bold tabular-nums"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-ink">
                                    Email / Info Akun yang Diberikan (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={form.data.account_info}
                                    onChange={(e) => form.setData('account_info', e.target.value)}
                                    placeholder="Contoh: akun04@raily.id | Profil 2 | PIN 1234"
                                    className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 font-mono text-xs"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-ink">
                                    Catatan Tambahan (Opsional)
                                </label>
                                <textarea
                                    rows="2"
                                    value={form.data.note}
                                    onChange={(e) => form.setData('note', e.target.value)}
                                    placeholder="Misal: Bayar via QRIS, minta diperpanjang otomatis"
                                    className="mt-1 w-full rounded-[10px] border-2 border-ink bg-surface p-2.5 text-sm"
                                />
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
                                    disabled={form.processing}
                                    className="sticker-btn gold-shimmer min-h-[44px] rounded-[12px] bg-cta px-6 text-sm font-bold text-white hover:bg-cta-hover disabled:opacity-60"
                                >
                                    {form.processing
                                        ? 'Menyimpan...'
                                        : editingWarranty
                                          ? 'Simpan Perubahan'
                                          : 'Simpan Garansi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ==================== CLAIM / REPLACE ACCOUNT MODAL ==================== */}
            {claimTarget && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="claim-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-3 backdrop-blur-[2px] sm:p-6"
                >
                    <div className="w-full max-w-md overflow-hidden rounded-[22px] border-2 border-ink bg-canvas shadow-[6px_6px_0_#4A1D2B]">
                        <div className="flex items-center justify-between border-b-2 border-ink bg-surface px-5 py-4">
                            <div>
                                <h2 id="claim-modal-title" className="font-display text-lg font-bold text-ink">
                                    Catat Klaim / Ganti Akun
                                </h2>
                                <p className="text-xs text-ink-muted">
                                    {claimTarget.warranty_code} · {claimTarget.customer_name}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setClaimTarget(null)}
                                aria-label="Tutup modal klaim"
                                className="sticker-btn inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-canvas text-ink"
                            >
                                <CloseIcon className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitClaim} className="space-y-4 p-5">
                            <div className="rounded-[12px] border border-ink/25 bg-accent-gold/35 p-3 text-xs text-ink">
                                Masa garansi tetap berakhir pada{' '}
                                <strong>{formatDateId(claimTarget.expires_at)}</strong> (tidak reset dari
                                awal).
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-ink">
                                    Info Akun Pengganti (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={claimForm.data.new_account_info}
                                    onChange={(e) => claimForm.setData('new_account_info', e.target.value)}
                                    placeholder="Email / profil / PIN pengganti"
                                    className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-surface px-3 font-mono text-xs"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-ink">
                                    Alasan / Catatan Klaim *
                                </label>
                                <textarea
                                    rows="2"
                                    required
                                    value={claimForm.data.claim_note}
                                    onChange={(e) => claimForm.setData('claim_note', e.target.value)}
                                    placeholder="Contoh: Kena hold pembayaran, diganti akun cadangan 08"
                                    className="mt-1 w-full rounded-[10px] border-2 border-ink bg-surface p-2.5 text-sm"
                                />
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setClaimTarget(null)}
                                    className="sticker-btn min-h-[42px] rounded-[12px] bg-surface px-4 text-xs font-bold text-ink"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={claimForm.processing}
                                    className="sticker-btn min-h-[42px] rounded-[12px] bg-cta px-5 text-xs font-bold text-white hover:bg-cta-hover"
                                >
                                    Simpan Klaim
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ==================== RECEIPT IMAGE PREVIEW & SHARE MODAL ==================== */}
            {receiptModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="receipt-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3 backdrop-blur-[2px] sm:p-6"
                >
                    <div className="flex max-h-[94vh] w-full max-w-lg flex-col overflow-hidden rounded-[24px] border-2 border-ink bg-canvas shadow-[6px_6px_0_#4A1D2B]">
                        <div className="flex items-center justify-between border-b-2 border-ink bg-surface px-5 py-4">
                            <div>
                                <h2 id="receipt-modal-title" className="font-display text-lg font-bold text-ink">
                                    Struk Gambar Garansi HD
                                </h2>
                                <p className="text-xs text-ink-muted">
                                    {receiptModal.warranty.warranty_code} · {receiptModal.warranty.customer_name}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setReceiptModal(null)}
                                aria-label="Tutup preview struk"
                                className="sticker-btn inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-canvas text-ink"
                            >
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-4 sm:p-5">
                            <div className="overflow-hidden rounded-[18px] border-2 border-ink bg-canvas">
                                <img
                                    src={receiptModal.dataUrl}
                                    alt={`Struk garansi ${receiptModal.warranty.warranty_code}`}
                                    className="h-auto w-full object-contain"
                                />
                            </div>

                            {receiptStatus && (
                                <div
                                    role="status"
                                    className="mt-3 flex items-start gap-2 rounded-[12px] border-2 border-[#165B33] bg-[#E6F6EC] px-3.5 py-2.5 text-xs font-bold text-[#165B33]"
                                >
                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{receiptStatus}</span>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2 border-t-2 border-ink bg-surface px-5 py-4">
                            <button
                                type="button"
                                onClick={handleCopyAndOpenWa}
                                className="sticker-btn gold-shimmer inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-cta px-4 text-sm font-bold text-white hover:bg-cta-hover"
                            >
                                <WhatsAppIcon className="h-4 w-4" />
                                <span>Salin Gambar &amp; Buka Chat WA</span>
                            </button>

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={handleNativeShare}
                                    className="sticker-btn inline-flex min-h-[42px] items-center justify-center rounded-[12px] bg-blush px-3 text-xs font-bold text-ink hover:bg-brand-pink"
                                >
                                    Share ke WA (HP)
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDownloadReceipt}
                                    className="sticker-btn inline-flex min-h-[42px] items-center justify-center rounded-[12px] bg-canvas px-3 text-xs font-bold text-ink hover:bg-blush"
                                >
                                    Download PNG
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
