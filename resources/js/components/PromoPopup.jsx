import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CloseIcon, CrownIcon } from './Icons';

export function PromoPopupCard({
    mode = 'image_and_text',
    badge = '',
    title = '',
    body = '',
    image = '',
    ctaText = '',
    ctaUrl = '',
    onClose,
    isPreview = false,
}) {
    const showImage = (mode === 'image_and_text' || mode === 'image_only') && Boolean(image);
    const showText = mode === 'image_and_text' || mode === 'text_only' || !showImage;
    const isExternal = ctaUrl && /^https?:\/\//i.test(ctaUrl);

    const handleCtaClick = (e) => {
        if (isPreview) {
            e.preventDefault();
            return;
        }
        if (ctaUrl && ctaUrl.startsWith('#')) {
            e.preventDefault();
            onClose?.();
            const target = document.querySelector(ctaUrl);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
            return;
        }
        onClose?.();
    };

    return (
        <div className="relative w-full overflow-hidden rounded-[24px] border-2 border-ink bg-canvas shadow-[6px_6px_0_#4A1D2B]">
            {/* Floating Close Button */}
            <button
                type="button"
                onClick={onClose}
                aria-label="Tutup notifikasi promo"
                className="sticker-btn absolute top-3 right-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-surface text-ink hover:bg-blush"
            >
                <CloseIcon className="h-5 w-5" />
            </button>

            {/* IMAGE ONLY MODE */}
            {mode === 'image_only' && showImage ? (
                <div className="bg-surface">
                    {ctaUrl ? (
                        <a
                            href={ctaUrl}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                            onClick={handleCtaClick}
                            className="block"
                        >
                            <img
                                src={image}
                                alt={title || 'Promo Raily Store'}
                                className="max-h-[75vh] w-full object-contain"
                            />
                        </a>
                    ) : (
                        <img
                            src={image}
                            alt={title || 'Promo Raily Store'}
                            className="max-h-[75vh] w-full object-contain"
                        />
                    )}
                    {ctaText && ctaUrl && (
                        <div className="border-t-2 border-ink bg-surface p-4">
                            <a
                                href={ctaUrl}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                onClick={handleCtaClick}
                                className="sticker-btn gold-shimmer inline-flex min-h-[46px] w-full items-center justify-center rounded-[12px] bg-cta px-5 text-sm font-bold text-white hover:bg-cta-hover"
                            >
                                {ctaText}
                            </a>
                        </div>
                    )}
                </div>
            ) : (
                <>
                    {/* IMAGE BANNER TOP (for image_and_text) */}
                    {showImage && (
                        <div className="border-b-2 border-ink bg-blush/50">
                            <img
                                src={image}
                                alt={title || 'Banner Promo Raily Store'}
                                className="max-h-64 w-full object-cover"
                            />
                        </div>
                    )}

                    {/* TEXT CONTENT BODY */}
                    {showText && (
                        <div className="p-5 sm:p-6">
                            {badge && (
                                <span className="gold-shimmer inline-flex items-center gap-1.5 rounded-[8px] border-2 border-ink bg-accent-gold px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink shadow-[2px_2px_0_#4A1D2B]">
                                    <CrownIcon className="h-3.5 w-3.5 text-accent-gold" />
                                    <span>{badge}</span>
                                </span>
                            )}

                            {title && (
                                <h2 className="font-display mt-3.5 pr-8 text-2xl font-bold leading-snug text-ink sm:text-3xl">
                                    {title}
                                </h2>
                            )}

                            {body && (
                                <div className="mt-3 max-h-56 overflow-y-auto rounded-[16px] border-2 border-ink/15 bg-surface p-3.5 text-sm leading-relaxed whitespace-pre-line text-ink">
                                    {body}
                                </div>
                            )}

                            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                                {ctaText && ctaUrl && (
                                    <a
                                        href={ctaUrl}
                                        target={isExternal ? '_blank' : undefined}
                                        rel={isExternal ? 'noopener noreferrer' : undefined}
                                        onClick={handleCtaClick}
                                        className="sticker-btn gold-shimmer inline-flex min-h-[46px] flex-1 items-center justify-center rounded-[12px] bg-cta px-5 text-sm font-bold text-white hover:bg-cta-hover"
                                    >
                                        {ctaText}
                                    </a>
                                )}
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="sticker-btn inline-flex min-h-[46px] items-center justify-center rounded-[12px] bg-surface px-4 text-sm font-bold text-ink hover:bg-blush"
                                >
                                    Nanti Saja
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default function PromoPopup({ storeSettings, suppress = false }) {
    const [isOpen, setIsOpen] = useState(false);
    const shouldReduceMotion = useReducedMotion();

    const enabled = storeSettings?.popup_enabled === '1' || storeSettings?.popup_enabled === true;
    const mode = storeSettings?.popup_mode || 'image_and_text';
    const badge = storeSettings?.popup_badge || '';
    const title = storeSettings?.popup_title || '';
    const body = storeSettings?.popup_body || '';
    const image = storeSettings?.popup_image || '';
    const ctaText = storeSettings?.popup_cta_text || '';
    const ctaUrl = storeSettings?.popup_cta_url || '';
    const frequency = storeSettings?.popup_frequency || 'session';
    const version = storeSettings?.popup_version || '1';

    const hasContent = Boolean(image || title || body);

    useEffect(() => {
        if (!enabled || !hasContent || suppress) return;

        const storageKey = `raily_promo_seen_${version}`;
        try {
            if (frequency === 'session' && window.sessionStorage.getItem(storageKey)) {
                return;
            }
            if (frequency === 'daily') {
                const seenAt = Number(window.localStorage.getItem(storageKey) || 0);
                if (seenAt && Date.now() - seenAt < 86400000) {
                    return;
                }
            }
        } catch {
            // Storage unavailable, fall through and show
        }

        const timer = window.setTimeout(() => {
            setIsOpen(true);
        }, 450);

        return () => window.clearTimeout(timer);
    }, [enabled, hasContent, suppress, frequency, version]);

    const handleClose = () => {
        setIsOpen(false);
        const storageKey = `raily_promo_seen_${version}`;
        try {
            if (frequency === 'session') {
                window.sessionStorage.setItem(storageKey, '1');
            } else if (frequency === 'daily') {
                window.localStorage.setItem(storageKey, String(Date.now()));
            }
        } catch {
            // Ignore storage errors
        }
    };

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') handleClose();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={title || 'Notifikasi Promo Raily Store'}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-ink/60 backdrop-blur-[2px]"
                    />

                    <motion.div
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        className="relative z-10 w-full max-w-md"
                    >
                        <PromoPopupCard
                            mode={mode}
                            badge={badge}
                            title={title}
                            body={body}
                            image={image}
                            ctaText={ctaText}
                            ctaUrl={ctaUrl}
                            onClose={handleClose}
                        />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
