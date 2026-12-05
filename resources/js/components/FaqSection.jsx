import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { FAQ_ITEMS } from '../data/catalog';
import { ChevronDownIcon } from './Icons';

export default function FaqSection() {
    const [openIndex, setOpenIndex] = useState(0);
    const shouldReduceMotion = useReducedMotion();

    return (
        <section id="faq" className="py-14 sm:py-18 lg:py-20">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.38 }}
                    className="text-center"
                >
                    <h2
                        className="font-display font-bold tracking-tight text-ink"
                        style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', lineHeight: 1.15 }}
                    >
                        Pertanyaan yang Sering Ditanyakan
                    </h2>
                    <p className="mt-2 text-sm text-ink-muted sm:text-base">
                        Hal penting seputar perbedaan paket, waktu proses, dan klaim garansi.
                    </p>
                </motion.div>

                <div className="mt-8 space-y-3">
                    {FAQ_ITEMS.map((item, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <motion.div
                                key={item.question}
                                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.32, delay: idx * 0.05 }}
                                className="sticker-card overflow-hidden rounded-[18px]"
                            >
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left"
                                >
                                    <span className="font-display text-base font-bold text-ink sm:text-lg">
                                        {item.question}
                                    </span>
                                    <span
                                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border-2 border-ink transition-transform duration-200 ${
                                            isOpen ? 'rotate-180 bg-brand-pink text-ink' : 'bg-canvas text-ink'
                                        }`}
                                    >
                                        <ChevronDownIcon className="h-5 w-5" />
                                    </span>
                                </button>

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.22, ease: 'easeOut' }}
                                            className="overflow-hidden"
                                        >
                                            <div className="border-t-2 border-dashed border-ink/20 px-5 py-4 text-sm leading-relaxed text-ink-muted">
                                                {item.answer}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
