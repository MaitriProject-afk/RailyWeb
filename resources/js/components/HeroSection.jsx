import {
    motion,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'motion/react';
import { useRef, useState } from 'react';
import { CrownIcon, SearchIcon } from './Icons';

const FLOATING_STICKERS = [
    {
        label: 'Netflix',
        title: 'Netflix',
        logo: '/images/logos/netflix.svg',
        bg: '#18181B',
        imgClass: 'h-6 w-6 sm:h-7 sm:w-7',
        pos: '-top-4 -left-2 sm:-top-5 sm:-left-4',
        rotate: -10,
        delay: 0,
    },
    {
        label: 'Spotify',
        title: 'Spotify',
        logo: '/images/logos/spotify.svg',
        bg: '#191414',
        imgClass: 'h-6 w-6 sm:h-7 sm:w-7',
        pos: '-top-4 right-6 sm:-top-5 sm:right-8',
        rotate: 8,
        delay: 0.6,
    },
    {
        label: 'Disney+',
        title: 'Disney+',
        logo: '/images/logos/disney-plus.svg',
        bg: '#FFFFFF',
        imgClass: 'h-7 w-9 sm:h-8 sm:w-10',
        pos: 'bottom-16 -left-2 sm:bottom-20 sm:-left-4',
        rotate: -6,
        delay: 1.1,
    },
    {
        label: 'YouTube',
        title: 'YouTube',
        logo: '/images/logos/youtube.svg',
        bg: '#E60000',
        imgClass: 'h-6 w-7 sm:h-7 sm:w-8',
        pos: 'bottom-14 -right-2 sm:bottom-16 sm:-right-4',
        rotate: 11,
        delay: 0.3,
    },
];

export default function HeroSection({ onQuickSearch }) {
    const [heroQuery, setHeroQuery] = useState('');
    const [floatPaused, setFloatPaused] = useState(false);
    const heroRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });
    const bannerY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [0, 32]);

    // Interactive 3D spring tilt on desktop pointer hover over banner frame
    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [5, -5]), {
        stiffness: 240,
        damping: 22,
    });
    const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-6, 6]), {
        stiffness: 240,
        damping: 22,
    });

    const handleFrameMouseMove = (e) => {
        if (shouldReduceMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
        pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handleFrameMouseLeave = () => {
        pointerX.set(0);
        pointerY.set(0);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onQuickSearch(heroQuery);
        const catalogEl = document.getElementById('katalog');
        if (catalogEl) {
            catalogEl.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
        }
    };

    const handleStickerClick = (query) => {
        onQuickSearch(query);
        const catalogEl = document.getElementById('katalog');
        if (catalogEl) {
            catalogEl.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
        }
    };

    return (
        <section
            id="top"
            ref={heroRef}
            className="relative overflow-hidden border-b-2 border-ink bg-canvas py-10 sm:py-14 lg:py-20"
        >
            {/* Soft blush decorative curves echoing banner wave */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blush/85"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-brand-pink/25"
            />

            <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
                {/* Left Column: Copy + Quick Search + CTA */}
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-6"
                >
                    <motion.div
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.03, rotate: -1 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                        className="gold-shimmer inline-flex items-center gap-2 rounded-[8px] border-2 border-ink bg-accent-gold px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#4A1D2B]"
                    >
                        <CrownIcon className="h-4 w-4 text-accent-gold" />
                        <span>Pusat Akun Premium Murah, Cepat &amp; Bergaransi</span>
                    </motion.div>

                    <h1
                        className="font-display mt-5 font-bold tracking-tight text-ink"
                        style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.65rem)', lineHeight: 1.08 }}
                    >
                        Langganan Aplikasi Favorit Jadi Lebih Hemat di{' '}
                        <motion.span
                            initial={shouldReduceMotion ? false : { scale: 0.85, rotate: -3 }}
                            animate={{ scale: 1, rotate: -1.5 }}
                            whileHover={shouldReduceMotion ? undefined : { scale: 1.05, rotate: 1 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 16 }}
                            className="inline-block rounded-xl border-2 border-ink bg-brand-pink px-2.5 py-0.5 text-ink shadow-[3px_3px_0_#4A1D2B]"
                        >
                            Raily Store
                        </motion.span>
                    </h1>

                    <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                        Pilih durasi 1, 2, hingga 3 bulan sesuai kebutuhanmu. Semua paket dilengkapi
                        deskripsi jelas, harga transparan, dan langsung terhubung ke WhatsApp admin
                        Raily Store.
                    </p>

                    {/* Quick Search Bar right in Hero */}
                    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                        <div className="relative flex-1">
                            <label htmlFor="hero-search" className="sr-only">
                                Cari aplikasi premium
                            </label>
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-ink-muted" />
                            <input
                                id="hero-search"
                                type="text"
                                value={heroQuery}
                                onChange={(e) => setHeroQuery(e.target.value)}
                                placeholder="Cari Netflix, Spotify, Canva, film, lagu..."
                                className="min-h-[48px] w-full rounded-[12px] border-2 border-ink bg-surface pr-4 pl-11 text-sm font-medium text-ink shadow-[3px_3px_0_#4A1D2B] transition-shadow placeholder:text-ink-muted/75 focus:shadow-[5px_5px_0_#4A1D2B] focus:outline-none"
                            />
                        </div>
                        <button
                            type="submit"
                            className="sticker-btn gold-shimmer inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-cta px-6 text-sm font-bold text-white hover:bg-cta-hover"
                        >
                            Cari di Katalog
                        </button>
                    </form>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <a
                            href="#katalog"
                            className="sticker-btn inline-flex min-h-[44px] items-center justify-center rounded-[12px] bg-surface px-5 text-sm font-bold text-ink hover:bg-blush"
                        >
                            Jelajahi Semua Kategori
                        </a>
                        <a
                            href="#cara-order"
                            className="inline-flex min-h-[44px] items-center px-2 text-sm font-bold text-ink underline decoration-brand-pink decoration-2 underline-offset-4 hover:text-cta"
                        >
                            Lihat Aturan Garansi
                        </a>
                    </div>
                </motion.div>

                {/* Right Column: Interactive 3D Sticker-Pop Banner Stage */}
                <motion.div
                    style={{ y: bannerY, perspective: 900 }}
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="relative px-2 py-2 lg:col-span-6"
                >
                    <motion.div
                        onMouseMove={handleFrameMouseMove}
                        onMouseLeave={handleFrameMouseLeave}
                        style={shouldReduceMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
                        className="relative rounded-[24px] border-2 border-ink bg-surface p-2.5 shadow-[6px_6px_0_#4A1D2B] sm:p-3"
                    >
                        {/* Floating Interactive App Sticker Badges */}
                        {FLOATING_STICKERS.map((sticker) => (
                            <motion.button
                                key={sticker.label}
                                type="button"
                                onClick={() => handleStickerClick(sticker.title)}
                                aria-label={`Cari cepat ${sticker.title}`}
                                animate={
                                    shouldReduceMotion || floatPaused
                                        ? { y: 0, rotate: sticker.rotate }
                                        : {
                                              y: [0, -7, 0],
                                              rotate: [sticker.rotate, sticker.rotate + 4, sticker.rotate],
                                          }
                                }
                                transition={
                                    shouldReduceMotion || floatPaused
                                        ? { duration: 0.2 }
                                        : {
                                              duration: 3.4,
                                              repeat: Infinity,
                                              ease: 'easeInOut',
                                              delay: sticker.delay,
                                          }
                                }
                                whileHover={shouldReduceMotion ? undefined : { scale: 1.18, rotate: 0 }}
                                whileTap={{ scale: 0.92 }}
                                className={`absolute z-20 flex h-12 w-12 items-center justify-center rounded-[14px] border-2 border-ink p-1.5 shadow-[3px_3px_0_#4A1D2B] sm:h-14 sm:w-14 ${sticker.pos}`}
                                style={{ backgroundColor: sticker.bg }}
                            >
                                <img
                                    src={sticker.logo}
                                    alt={`Logo ${sticker.title}`}
                                    width="32"
                                    height="32"
                                    className={`object-contain ${sticker.imgClass}`}
                                />
                            </motion.button>
                        ))}

                        <img
                            src="/images/raily-banner.jpg"
                            alt="Banner resmi Raily Store menampilkan maskot kelinci dengan berbagai ikon aplikasi premium"
                            width="1584"
                            height="672"
                            fetchPriority="high"
                            className="h-auto w-full rounded-[16px] border-2 border-ink object-cover"
                        />

                        {/* Tactile Info Strip inside showcase frame */}
                        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-[12px] border-2 border-ink bg-canvas px-2 py-2">
                                <span className="font-display block text-sm font-bold text-ink sm:text-base">
                                    1 - 12 Bln
                                </span>
                                <span className="block text-[11px] font-semibold text-ink-muted sm:text-xs">
                                    Pilihan Durasi
                                </span>
                            </div>
                            <div className="rounded-[12px] border-2 border-ink bg-blush px-2 py-2">
                                <span className="font-display block text-sm font-bold text-ink sm:text-base">
                                    Order WA
                                </span>
                                <span className="block text-[11px] font-semibold text-ink-muted sm:text-xs">
                                    Respon Cepat
                                </span>
                            </div>
                            <div className="gold-shimmer rounded-[12px] border-2 border-ink bg-accent-gold px-2 py-2">
                                <span className="font-display block text-sm font-bold text-ink sm:text-base">
                                    Bergaransi
                                </span>
                                <span className="block text-[11px] font-semibold text-ink sm:text-xs">
                                    Sesuai Durasi
                                </span>
                            </div>
                        </div>

                        {!shouldReduceMotion && (
                            <div className="mt-2 flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setFloatPaused((p) => !p)}
                                    className="rounded-lg px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
                                >
                                    {floatPaused ? 'Aktifkan animasi sticker' : 'Jeda animasi sticker'}
                                </button>
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
