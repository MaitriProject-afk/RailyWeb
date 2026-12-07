import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { buildWhatsAppUrl, formatRupiah } from '../data/catalog';
import { CartIcon, CheckIcon, CloseIcon, CrownIcon, WhatsAppIcon } from './Icons';

export default function ProductDetailModal({
    product,
    initialVariantId,
    whatsappNumber,
    onClose,
    onAddToCart,
}) {
    const [selectedVariantId, setSelectedVariantId] = useState(
        initialVariantId || product?.variants?.[0]?.id || '',
    );
    const [qty, setQty] = useState(1);

    useEffect(() => {
        if (product) {
            setSelectedVariantId(initialVariantId || product.variants[0].id);
            setQty(1);
        }
    }, [product, initialVariantId]);

    useEffect(() => {
        if (!product) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [product, onClose]);

    const activeVariant =
        product?.variants?.find((v) => v.id === selectedVariantId) || product?.variants?.[0];

    const totalPrice = activeVariant ? activeVariant.price * qty : 0;

    const waMessage =
        product && activeVariant
            ? `Halo Raily Store! Saya mau order:\n- Produk: ${product.name}\n- Paket: ${activeVariant.label} (${activeVariant.type})\n- Jumlah: ${qty}\n- Total: ${formatRupiah(totalPrice)}\n\nMohon info pembayaran ya, terima kasih!`
            : '';

    return (
        <AnimatePresence>
            {product && activeVariant && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="product-modal-title"
                    className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]"
                    />

                    <motion.div
                        initial={{ y: '100%', opacity: 0.6 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: '100%', opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                        className="relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[24px] border-t-2 border-x-2 border-ink bg-canvas sm:max-w-xl sm:rounded-[24px] sm:border-2 sm:shadow-[6px_6px_0_#4A1D2B]"
                    >
                        {/* Top handle for mobile sheet */}
                        <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-ink/25 sm:hidden" />

                        {/* Header */}
                        <div className="flex items-start justify-between gap-3 border-b-2 border-ink/15 px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div
                                    className="font-display flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-2 border-ink p-1.5 text-base font-bold shadow-[2px_2px_0_#4A1D2B]"
                                    style={{
                                        backgroundColor: product.emblemBg,
                                        color: product.emblemColor,
                                    }}
                                >
                                    {product.logo ? (
                                        <img
                                            src={product.logo}
                                            alt={`Logo ${product.name}`}
                                            width="36"
                                            height="36"
                                            className="h-full w-full object-contain"
                                        />
                                    ) : (
                                        <span aria-hidden="true">{product.monogram}</span>
                                    )}
                                </div>
                                <div>
                                    <h3
                                        id="product-modal-title"
                                        className="font-display text-xl font-bold text-ink"
                                    >
                                        {product.name}
                                    </h3>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                                        {activeVariant.hasWarranty === false ? (
                                            <span className="rounded-[8px] border border-ink/35 bg-blush px-2 py-0.5 text-[11px] font-bold text-ink-muted">
                                                No Garansi
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-[8px] border border-ink bg-accent-gold px-2 py-0.5 text-[11px] font-bold text-ink">
                                                <CrownIcon className="h-3.5 w-3.5 text-accent-gold" />
                                                {product.warranty}
                                            </span>
                                        )}
                                        {!product.inStock && (
                                            <span className="rounded-[8px] border border-[#9E1C36] bg-[#FDE8EC] px-2 py-0.5 text-[11px] font-bold text-[#9E1C36]">
                                                Stok Habis
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Tutup detail produk"
                                className="sticker-btn inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[12px] bg-surface text-ink hover:bg-blush"
                            >
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Scrollable Body */}
                        <div className="overflow-y-auto px-5 py-4">
                            {/* Description */}
                            <div>
                                <h4 className="font-display text-sm font-bold uppercase tracking-wide text-ink-muted">
                                    Deskripsi Produk
                                </h4>
                                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                                    {product.description}
                                </p>
                                <ul className="mt-3 space-y-1.5">
                                    {product.features.map((feat) => (
                                        <li
                                            key={feat}
                                            className="flex items-start gap-2 text-sm text-ink-muted"
                                        >
                                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-ink bg-blush text-ink">
                                                <CheckIcon className="h-3 w-3" />
                                            </span>
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* All Variants & Prices */}
                            <div className="mt-5">
                                <h4 className="font-display text-sm font-bold uppercase tracking-wide text-ink-muted">
                                    Pilih Durasi &amp; Harga
                                </h4>
                                <div
                                    role="radiogroup"
                                    aria-label={`Pilih paket untuk ${product.name}`}
                                    className="mt-2.5 space-y-2"
                                >
                                    {product.variants.map((variant) => {
                                        const isSelected = variant.id === activeVariant.id;
                                        return (
                                            <button
                                                key={variant.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={isSelected}
                                                onClick={() => setSelectedVariantId(variant.id)}
                                                className={`flex w-full items-center justify-between gap-3 rounded-[14px] border-2 p-3.5 text-left transition-all ${
                                                    isSelected
                                                        ? 'border-ink bg-surface shadow-[3px_3px_0_#4A1D2B]'
                                                        : 'border-ink/25 bg-surface/65 hover:border-ink'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-ink ${
                                                                isSelected ? 'bg-cta' : 'bg-surface'
                                                            }`}
                                                        />
                                                        <span className="text-sm font-bold text-ink">
                                                            {variant.label}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 pl-6 text-xs text-ink-muted">
                                                        {variant.note}
                                                    </p>
                                                </div>
                                                <span className="font-display shrink-0 text-base font-bold tabular-nums text-ink sm:text-lg">
                                                    {formatRupiah(variant.price)}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Quantity Stepper */}
                            <div className="mt-5 flex items-center justify-between rounded-[14px] border-2 border-ink bg-surface px-4 py-3">
                                <span className="text-sm font-bold text-ink">Jumlah Pesanan</span>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                                        aria-label="Kurangi jumlah"
                                        className="sticker-btn inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-canvas text-lg font-bold text-ink"
                                    >
                                        -
                                    </button>
                                    <span className="min-w-[28px] text-center text-base font-bold tabular-nums text-ink">
                                        {qty}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setQty((q) => q + 1)}
                                        aria-label="Tambah jumlah"
                                        className="sticker-btn inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-canvas text-lg font-bold text-ink"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Footer with Total + Dual CTA */}
                        <div className="border-t-2 border-ink bg-surface px-5 py-4">
                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                                    Total ({activeVariant.label})
                                </span>
                                <span className="font-display text-2xl font-bold tabular-nums text-ink">
                                    {formatRupiah(totalPrice)}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <button
                                    type="button"
                                    disabled={!product.inStock}
                                    onClick={() => {
                                        onAddToCart(product, activeVariant, qty);
                                        onClose();
                                    }}
                                    className={`sticker-btn gold-shimmer inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[12px] px-4 text-sm font-bold ${
                                        product.inStock
                                            ? 'bg-cta text-white hover:bg-cta-hover'
                                            : 'bg-blush/50 text-ink-muted opacity-70 shadow-none'
                                    }`}
                                >
                                    <CartIcon className="h-4 w-4" />
                                    <span>{product.inStock ? 'Tambah ke Keranjang' : 'Stok Habis'}</span>
                                </button>

                                {product.inStock ? (
                                    <a
                                        href={buildWhatsAppUrl(waMessage, whatsappNumber)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="sticker-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[12px] bg-blush px-4 text-sm font-bold text-ink hover:bg-brand-pink"
                                    >
                                        <WhatsAppIcon className="h-4 w-4" />
                                        <span>Beli Cepat via WA</span>
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        disabled
                                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[12px] border-2 border-ink/30 bg-canvas px-4 text-sm font-bold text-ink-muted opacity-70"
                                    >
                                        <WhatsAppIcon className="h-4 w-4" />
                                        <span>Belum Tersedia</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
