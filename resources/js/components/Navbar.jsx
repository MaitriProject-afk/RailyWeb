import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { CartIcon, CloseIcon, MenuIcon } from './Icons';

const NAV_LINKS = [
    { href: '#katalog', label: 'Katalog' },
    { href: '#cara-order', label: 'Cara Order & Garansi' },
    { href: '#faq', label: 'FAQ' },
];

export default function Navbar({ cartCount, onOpenCart }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const shouldReduceMotion = useReducedMotion();
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 220,
        damping: 30,
        restDelta: 0.001,
    });

    useEffect(() => {
        if (!mobileMenuOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setMobileMenuOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileMenuOpen]);

    return (
        <header className="sticky top-0 z-40 border-b-2 border-ink bg-canvas/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
                <a
                    href="#top"
                    className="group flex items-center gap-3 rounded-xl focus-visible:outline-none"
                    aria-label="Raily Store beranda"
                >
                    <motion.img
                        whileHover={shouldReduceMotion ? undefined : { rotate: -8, scale: 1.06 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                        src="/images/raily-logo.jpg"
                        alt="Logo Raily Store"
                        width="44"
                        height="44"
                        className="h-11 w-11 rounded-full border-2 border-ink object-cover shadow-[2px_2px_0_#4A1D2B]"
                    />
                    <div className="leading-tight">
                        <span className="font-display block text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-cta">
                            Raily Store
                        </span>
                        <span className="block text-xs font-medium text-ink-muted">
                            Pusat Akun Premium Murah
                        </span>
                    </div>
                </a>

                <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
                    {NAV_LINKS.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold text-ink transition-colors hover:bg-blush"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <motion.button
                        key={`cart-btn-${cartCount}`}
                        type="button"
                        onClick={onOpenCart}
                        animate={
                            cartCount > 0 && !shouldReduceMotion
                                ? { rotate: [0, -7, 7, -3, 0], scale: [1, 1.08, 1] }
                                : undefined
                        }
                        transition={{ duration: 0.42, ease: 'easeOut' }}
                        aria-label={`Buka keranjang belanja, ${cartCount} item`}
                        className="sticker-btn relative inline-flex min-h-[44px] items-center gap-2 rounded-[12px] bg-surface px-3.5 text-sm font-bold text-ink hover:bg-blush"
                    >
                        <CartIcon className="h-5 w-5" />
                        <span className="hidden sm:inline">Keranjang</span>
                        <motion.span
                            key={cartCount}
                            initial={shouldReduceMotion ? false : { scale: 0.5 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 520, damping: 16 }}
                            className={`inline-flex min-w-[24px] items-center justify-center rounded-full border-2 border-ink px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                                cartCount > 0 ? 'bg-accent-gold text-ink' : 'bg-blush text-ink'
                            }`}
                        >
                            {cartCount}
                        </motion.span>
                    </motion.button>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                        aria-expanded={mobileMenuOpen}
                        className="sticker-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] bg-surface text-ink hover:bg-blush md:hidden"
                    >
                        {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Crisp scroll progress ribbon */}
            {!shouldReduceMotion && (
                <motion.div
                    aria-hidden="true"
                    style={{ scaleX }}
                    className="h-[3px] origin-left bg-gradient-to-r from-brand-pink via-cta to-accent-gold"
                />
            )}

            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.nav
                        aria-label="Navigasi mobile"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="overflow-hidden border-t-2 border-ink bg-surface md:hidden"
                    >
                        <div className="flex flex-col gap-1 px-4 py-3">
                            {NAV_LINKS.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-semibold text-ink transition-colors hover:bg-blush"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
