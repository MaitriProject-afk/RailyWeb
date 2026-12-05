import { STORE_CONFIG } from '../data/catalog';

export default function Footer({ storeSettings }) {
    const storeName = storeSettings?.store_name || STORE_CONFIG.name;
    const tagline = storeSettings?.tagline || STORE_CONFIG.tagline;
    const operatingHours = storeSettings?.operating_hours || STORE_CONFIG.operatingHours;
    const waDisplay = storeSettings?.whatsapp_display || STORE_CONFIG.whatsappDisplay;

    return (
        <footer className="border-t-2 border-ink bg-surface pb-24 pt-10 lg:pb-10">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
                <div className="flex items-center gap-3.5">
                    <img
                        src="/images/raily-logo.jpg"
                        alt={`Logo ${storeName}`}
                        width="52"
                        height="52"
                        className="h-13 w-13 rounded-full border-2 border-ink object-cover shadow-[2px_2px_0_#4A1D2B]"
                    />
                    <div>
                        <p className="font-display text-xl font-bold text-ink">{storeName}</p>
                        <p className="text-xs font-medium text-ink-muted">{tagline}</p>
                        <p className="mt-1 text-xs font-semibold text-ink">
                            Jam Operasional: {operatingHours} · WA: {waDisplay}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-ink">
                    <a href="#katalog" className="hover:text-cta">
                        Katalog
                    </a>
                    <a href="#cara-order" className="hover:text-cta">
                        Cara Order &amp; Garansi
                    </a>
                    <a href="#faq" className="hover:text-cta">
                        FAQ
                    </a>
                </div>
            </div>
        </footer>
    );
}
