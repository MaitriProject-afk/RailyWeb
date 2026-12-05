import { motion, useReducedMotion } from 'motion/react';
import { CheckIcon, CrownIcon, ShieldCheckIcon } from './Icons';

export default function OrderGuideSection() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section
            id="cara-order"
            className="border-y-2 border-ink bg-blush/55 py-14 sm:py-18 lg:py-20"
        >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                {/* Left: Dual Order Flow Comparison (7 cols) */}
                <div className="lg:col-span-7">
                    <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <h2
                            className="font-display font-bold tracking-tight text-ink"
                            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', lineHeight: 1.15 }}
                        >
                            Cara Order Praktis via WhatsApp
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                            Semua pesanan diproses langsung oleh admin lewat WhatsApp dengan format
                            otomatis, bisa beli satuan atau kumpulkan banyak paket di keranjang dulu.
                        </p>
                    </motion.div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <motion.div
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                            className="sticker-card sticker-card-interactive rounded-[20px] p-5"
                        >
                            <span className="inline-block rounded-[8px] border-2 border-ink bg-brand-pink px-2.5 py-0.5 text-xs font-bold text-ink">
                                Opsi 1: Beli Banyak Sekaligus
                            </span>
                            <h3 className="font-display mt-3 text-lg font-bold text-ink">
                                Kumpulkan di Keranjang
                            </h3>
                            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                                <li className="flex items-start gap-2">
                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cta" />
                                    <span>Pilih durasi 1, 2, atau 3 bulan lalu klik + Keranjang.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cta" />
                                    <span>Buka keranjang, cek total harga semua aplikasi.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cta" />
                                    <span>Klik Kirim Pesanan ke WhatsApp, semua daftar otomatis terisi.</span>
                                </li>
                            </ul>
                        </motion.div>

                        <motion.div
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                            className="sticker-card sticker-card-interactive rounded-[20px] p-5"
                        >
                            <span className="inline-block rounded-[8px] border-2 border-ink bg-canvas px-2.5 py-0.5 text-xs font-bold text-ink">
                                Opsi 2: Beli Cepat via WA
                            </span>
                            <h3 className="font-display mt-3 text-lg font-bold text-ink">
                                Langsung Terhubung ke Admin
                            </h3>
                            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                                <li className="flex items-start gap-2">
                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cta" />
                                    <span>Buka detail produk, pilih durasi, klik Beli Cepat via WA.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cta" />
                                    <span>Format pesan otomatis terisi nama produk dan harga.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cta" />
                                    <span>Bisa tanya ketersediaan atau rekomendasi paket dulu.</span>
                                </li>
                            </ul>
                        </motion.div>
                    </div>
                </div>

                {/* Right: Warranty Card with Crown Gold Accent (5 cols) */}
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-5"
                >
                    <div className="sticker-card sticker-card-interactive gold-shimmer h-full rounded-[24px] bg-surface p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] border-2 border-ink bg-accent-gold text-ink shadow-[2px_2px_0_#4A1D2B]">
                                <ShieldCheckIcon className="h-6 w-6" />
                            </div>
                            <div>
                                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-ink-muted">
                                    <CrownIcon className="h-3.5 w-3.5 text-accent-gold" />
                                    Jaminan Raily Store
                                </span>
                                <h3 className="font-display text-xl font-bold text-ink">
                                    Aturan Garansi Jelas
                                </h3>
                            </div>
                        </div>

                        <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink">
                            <li className="rounded-[12px] border-2 border-ink/15 bg-canvas px-3.5 py-2.5">
                                <strong>Garansi Penuh Sesuai Durasi:</strong> Akun bermasalah di tengah masa
                                aktif akan diperbaiki atau diganti baru sesuai sisa hari.
                            </li>
                            <li className="rounded-[12px] border-2 border-ink/15 bg-canvas px-3.5 py-2.5">
                                <strong>Aturan Pemakaian Adil:</strong> Khusus paket Sharing, jangan ubah
                                password, email, atau membagikan akun ke perangkat lain.
                            </li>
                            <li className="rounded-[12px] border-2 border-ink/15 bg-canvas px-3.5 py-2.5">
                                <strong>Klaim Tanpa Ribet:</strong> Cukup kirim screenshot kendala dan bukti
                                transaksi ke WhatsApp admin Raily Store.
                            </li>
                        </ul>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
