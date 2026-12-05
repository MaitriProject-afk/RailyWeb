import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { buildWhatsAppUrl, formatRupiah } from '../data/catalog';
import { CartIcon, CloseIcon, TrashIcon, WhatsAppIcon } from './Icons';

export default function CartDrawer({
    isOpen,
    items,
    whatsappNumber,
    onClose,
    onOpen,
    onUpdateQty,
    onRemoveItem,
    onClearCart,
}) {
    const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.variant.price * item.qty, 0);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, onClose]);

    const buildCartWaMessage = () => {
        const lines = items.map(
            (item, idx) =>
                `${idx + 1}. ${item.product.name} (${item.variant.label}) x${item.qty} = ${formatRupiah(
                    item.variant.price * item.qty,
                )}`,
        );
        return `Halo Raily Store! Saya mau order:\n${lines.join('\n')}\n\nTotal: ${formatRupiah(
            subtotal,
        )}\nMohon info pembayaran ya, terima kasih!`;
    };

    return (
        <>
            {/* MOBILE FLOATING CART BAR (visible on mobile when cart has items & drawer is closed) */}
            <AnimatePresence>
                {!isOpen && totalItems > 0 && (
                    <motion.div
                        initial={{ y: 90, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 90, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="fixed right-4 bottom-4 left-4 z-40 lg:hidden"
                    >
                        <button
                            type="button"
                            onClick={onOpen}
                            className="sticker-btn flex min-h-[54px] w-full items-center justify-between rounded-[16px] bg-cta px-4 text-white shadow-[4px_4px_0_#4A1D2B] hover:bg-cta-hover"
                        >
                            <span className="flex items-center gap-2.5 text-sm font-bold">
                                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink bg-accent-gold text-xs font-bold tabular-nums text-ink">
                                    {totalItems}
                                </span>
                                <span>Lihat Keranjang</span>
                            </span>
                            <span className="font-display text-base font-bold tabular-nums">
                                {formatRupiah(subtotal)}
                            </span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* SLIDE-OVER CART DRAWER */}
            <AnimatePresence>
                {isOpen && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cart-drawer-title"
                        className="fixed inset-0 z-50 flex justify-end"
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]"
                        />

                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                            className="relative z-10 flex h-full w-full max-w-md flex-col border-l-2 border-ink bg-canvas"
                        >
                            {/* Drawer Header */}
                            <div className="flex items-center justify-between border-b-2 border-ink bg-surface px-5 py-4">
                                <div className="flex items-center gap-2.5">
                                    <CartIcon className="h-5 w-5 text-ink" />
                                    <h3 id="cart-drawer-title" className="font-display text-xl font-bold text-ink">
                                        Keranjang Belanja
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Tutup keranjang"
                                    className="sticker-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] bg-canvas text-ink hover:bg-blush"
                                >
                                    <CloseIcon className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Drawer Body */}
                            <div className="flex-1 overflow-y-auto px-5 py-4">
                                {items.length === 0 ? (
                                    <div className="sticker-card rounded-[20px] p-7 text-center">
                                        <p className="font-display text-lg font-bold text-ink">
                                            Keranjang masih kosong
                                        </p>
                                        <p className="mt-1.5 text-sm text-ink-muted">
                                            Pilih aplikasi premium dan durasi langganan dari katalog, lalu kirim
                                            semua pesanan sekaligus ke WhatsApp admin.
                                        </p>
                                        <a
                                            href="#katalog"
                                            onClick={onClose}
                                            className="sticker-btn mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[12px] bg-cta px-5 text-sm font-bold text-white hover:bg-cta-hover"
                                        >
                                            Lihat Katalog
                                        </a>
                                    </div>
                                ) : (
                                    <>
                                        <div className="mb-3 flex items-center justify-between">
                                            <span className="text-xs font-bold text-ink-muted">
                                                {totalItems} item siap dipesan via WhatsApp
                                            </span>
                                            <button
                                                type="button"
                                                onClick={onClearCart}
                                                className="text-xs font-bold text-cta underline underline-offset-2 hover:text-cta-hover"
                                            >
                                                Kosongkan
                                            </button>
                                        </div>

                                        <ul className="space-y-3">
                                            {items.map((item) => (
                                                <li
                                                    key={`${item.product.id}-${item.variant.id}`}
                                                    className="sticker-card rounded-[16px] p-3.5"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <p className="font-display text-base font-bold text-ink">
                                                                {item.product.name}
                                                            </p>
                                                            <p className="text-xs font-semibold text-ink-muted">
                                                                {item.variant.label} · {item.variant.type}
                                                            </p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onRemoveItem(item.product.id, item.variant.id)
                                                            }
                                                            aria-label={`Hapus ${item.product.name}`}
                                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-blush hover:text-cta"
                                                        >
                                                            <TrashIcon className="h-4 w-4" />
                                                        </button>
                                                    </div>

                                                    <div className="mt-3 flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    onUpdateQty(item.product.id, item.variant.id, -1)
                                                                }
                                                                aria-label="Kurangi jumlah item"
                                                                className="sticker-btn inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-canvas font-bold text-ink"
                                                            >
                                                                -
                                                            </button>
                                                            <span className="min-w-[24px] text-center text-sm font-bold tabular-nums text-ink">
                                                                {item.qty}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    onUpdateQty(item.product.id, item.variant.id, 1)
                                                                }
                                                                aria-label="Tambah jumlah item"
                                                                className="sticker-btn inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-canvas font-bold text-ink"
                                                            >
                                                                +
                                                            </button>
                                                        </div>

                                                        <span className="font-display text-base font-bold tabular-nums text-ink">
                                                            {formatRupiah(item.variant.price * item.qty)}
                                                        </span>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                            </div>

                            {/* Drawer Footer: WhatsApp-only order */}
                            {items.length > 0 && (
                                <div className="border-t-2 border-ink bg-surface px-5 py-4">
                                    <div className="mb-3 flex items-center justify-between">
                                        <span className="text-sm font-bold text-ink-muted">Total Estimasi</span>
                                        <span className="font-display text-2xl font-bold tabular-nums text-ink">
                                            {formatRupiah(subtotal)}
                                        </span>
                                    </div>

                                    <a
                                        href={buildWhatsAppUrl(buildCartWaMessage(), whatsappNumber)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="sticker-btn gold-shimmer inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-cta px-4 text-sm font-bold text-white hover:bg-cta-hover"
                                    >
                                        <WhatsAppIcon className="h-5 w-5" />
                                        <span>Kirim Pesanan ke WhatsApp</span>
                                    </a>
                                    <p className="mt-2 text-center text-[11px] font-medium text-ink-muted">
                                        Format pesanan otomatis terisi dan langsung terhubung ke admin.
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
