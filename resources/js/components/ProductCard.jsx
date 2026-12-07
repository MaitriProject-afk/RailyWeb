import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useState } from 'react';
import { formatRupiah } from '../data/catalog';
import { CartIcon, CrownIcon } from './Icons';

const BURST_PARTICLES = [
    { x: -28, y: -26, color: '#FFD369', size: 8 },
    { x: 0, y: -34, color: '#F48A9D', size: 7 },
    { x: 28, y: -24, color: '#FFD369', size: 8 },
    { x: -34, y: -4, color: '#FFE2E6', size: 6 },
    { x: 34, y: -6, color: '#C63D5C', size: 7 },
    { x: 14, y: -32, color: '#FFFFFF', size: 6 },
];

export default function ProductCard({ product, onOpenDetail, onQuickAdd }) {
    const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
    const [burstKey, setBurstKey] = useState(0);
    const [justAdded, setJustAdded] = useState(false);
    const shouldReduceMotion = useReducedMotion();

    // Subtle glossy spotlight following cursor on desktop hover
    const mouseX = useMotionValue(50);
    const mouseY = useMotionValue(50);
    const smoothX = useSpring(mouseX, { stiffness: 260, damping: 28 });
    const smoothY = useSpring(mouseY, { stiffness: 260, damping: 28 });
    const spotlightBg = useMotionTemplate`radial-gradient(240px circle at ${smoothX}% ${smoothY}%, rgba(244, 138, 157, 0.16), transparent 70%)`;

    const activeVariant =
        product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

    const handleMouseMove = (e) => {
        if (shouldReduceMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
        mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
    };

    const handleAdd = () => {
        if (!product.inStock) return;
        onQuickAdd(product, activeVariant);
        setBurstKey((k) => k + 1);
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 1100);
    };

    return (
        <motion.article
            layout
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={handleMouseMove}
            className={`group sticker-card sticker-card-interactive relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[20px] p-4 sm:p-5 ${
                product.featured ? 'ring-2 ring-accent-gold ring-offset-2 ring-offset-canvas' : ''
            }`}
        >
            {/* Warm subtle pointer sheen on desktop hover */}
            {!shouldReduceMotion && (
                <motion.div
                    aria-hidden="true"
                    style={{ background: spotlightBg }}
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
            )}

            <div className="relative z-10">
                {/* Row 1: Identity + Status/Featured Tag */}
                <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                        <motion.div
                            whileHover={shouldReduceMotion ? undefined : { rotate: -8, scale: 1.08 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                            className="font-display flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-2 border-ink p-1.5 text-base font-bold shadow-[2px_2px_0_#4A1D2B] transition-transform duration-200 group-hover:-rotate-3"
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
                        </motion.div>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-display break-words text-base font-semibold leading-snug text-ink sm:text-lg">
                                <a
                                    href={`/produk/${product.id}`}
                                    onClick={(e) => {
                                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                                        e.preventDefault();
                                        onOpenDetail(product, activeVariant.id);
                                    }}
                                    className="transition-colors hover:text-cta"
                                >
                                    {product.name}
                                </a>
                            </h3>
                            <p className="mt-0.5 text-xs font-medium text-ink-muted">
                                {product.shortInfo}
                            </p>
                        </div>
                    </div>

                    {product.inStock ? (
                        product.featured ? (
                            <span className="gold-shimmer inline-flex shrink-0 items-center gap-1 rounded-[8px] border-2 border-ink bg-accent-gold px-2 py-0.5 text-[11px] font-bold text-ink">
                                <CrownIcon className="h-3.5 w-3.5 text-accent-gold" />
                                Favorit
                            </span>
                        ) : (
                            <span className="shrink-0 rounded-[8px] border-2 border-[#165B33] bg-[#E6F6EC] px-2 py-0.5 text-[11px] font-bold text-[#165B33]">
                                Ready
                            </span>
                        )
                    ) : (
                        <span className="shrink-0 rounded-[8px] border-2 border-[#9E1C36] bg-[#FDE8EC] px-2 py-0.5 text-[11px] font-bold text-[#9E1C36]">
                            Habis
                        </span>
                    )}
                </div>

                {/* Row 2: Description preview */}
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {product.description}
                </p>

                {/* Row 3: Multi-price Duration Selector with sliding spring pill */}
                <div className="mt-4">
                    <span className="block text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                        Pilih Paket ({product.variants.length} opsi):
                    </span>
                    <div
                        role="radiogroup"
                        aria-label={`Pilihan paket untuk ${product.name}`}
                        className="mt-2 flex flex-wrap gap-1.5"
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
                                    className={`relative min-h-[36px] rounded-[10px] border-2 px-2.5 py-1 text-xs font-bold transition-colors ${
                                        isSelected
                                            ? 'border-ink text-ink'
                                            : 'border-ink/25 bg-canvas text-ink-muted hover:border-ink hover:text-ink'
                                    }`}
                                >
                                    {isSelected && (
                                        <motion.span
                                            layoutId={`variant-pill-${product.id}`}
                                            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                                            className="absolute inset-0 -z-10 rounded-[8px] bg-brand-pink shadow-[2px_2px_0_#4A1D2B]"
                                        />
                                    )}
                                    <span className="relative z-10">{variant.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Row 4: Live Price + Dual Actions */}
            <div className="relative z-10 mt-5 border-t-2 border-dashed border-ink/20 pt-4">
                <div className="flex items-end justify-between gap-2">
                    <div>
                        <span className="block text-xs font-medium text-ink-muted">
                            {activeVariant.type} · {activeVariant.duration}
                        </span>
                        <motion.p
                            key={activeVariant.price}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: -8, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                            className="font-display text-2xl font-bold tabular-nums text-ink"
                        >
                            {formatRupiah(activeVariant.price)}
                        </motion.p>
                    </div>
                    {activeVariant.hasWarranty === false ? (
                        <span className="rounded-[8px] border border-ink/30 bg-blush/60 px-2 py-1 text-[11px] font-bold text-ink-muted">
                            No Garansi
                        </span>
                    ) : (
                        <span className="rounded-[8px] border border-ink/25 bg-canvas px-2 py-1 text-[11px] font-semibold text-ink">
                            {product.warranty}
                        </span>
                    )}
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <a
                        href={`/produk/${product.id}`}
                        onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                            e.preventDefault();
                            onOpenDetail(product, activeVariant.id);
                        }}
                        className="sticker-btn inline-flex min-h-[44px] items-center justify-center rounded-[12px] bg-surface px-3 text-xs font-bold text-ink hover:bg-blush sm:text-sm"
                    >
                        Detail &amp; WA
                    </a>

                    <div className="relative">
                        {/* Juicy mini confetti/star burst on add to cart */}
                        <AnimatePresence>
                            {burstKey > 0 && !shouldReduceMotion && (
                                <span
                                    key={burstKey}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 left-1/2 z-20"
                                >
                                    {BURST_PARTICLES.map((p, idx) => (
                                        <motion.span
                                            key={idx}
                                            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                                            animate={{ x: p.x, y: p.y, scale: 0.2, opacity: 0 }}
                                            transition={{ duration: 0.45, ease: 'easeOut' }}
                                            style={{
                                                width: p.size,
                                                height: p.size,
                                                backgroundColor: p.color,
                                            }}
                                            className="absolute rounded-full border border-ink"
                                        />
                                    ))}
                                </span>
                            )}
                        </AnimatePresence>

                        <motion.button
                            type="button"
                            disabled={!product.inStock}
                            onClick={handleAdd}
                            whileTap={product.inStock && !shouldReduceMotion ? { scale: 0.95 } : undefined}
                            className={`sticker-btn gold-shimmer inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[12px] px-3 text-xs font-bold sm:text-sm ${
                                !product.inStock
                                    ? 'bg-blush/50 text-ink-muted opacity-70 shadow-none'
                                    : justAdded
                                      ? 'bg-accent-gold text-ink'
                                      : 'bg-cta text-white hover:bg-cta-hover'
                            }`}
                        >
                            <CartIcon className="h-4 w-4" />
                            <span>{!product.inStock ? 'Habis' : justAdded ? 'Masuk!' : '+ Keranjang'}</span>
                        </motion.button>
                    </div>
                </div>
            </div>
        </motion.article>
    );
}
