import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { PromoPopupCard } from './PromoPopup';

const MODE_OPTIONS = [
    {
        id: 'image_and_text',
        label: 'Gambar + Teks',
        desc: 'Banner di atas + badge, judul, daftar promo & tombol',
    },
    {
        id: 'image_only',
        label: 'Gambar Saja',
        desc: 'Tampilkan poster promo full (bisa diklik ke link)',
    },
    {
        id: 'text_only',
        label: 'Teks Saja',
        desc: 'Kartu pengumuman / daftar flash sale tanpa gambar',
    },
];

export default function AdminPromoPopupTab({ settings }) {
    const [localPreviewUrl, setLocalPreviewUrl] = useState(null);

    const form = useForm({
        popup_enabled: settings.popup_enabled === '1' || settings.popup_enabled === true,
        popup_mode: settings.popup_mode || 'image_and_text',
        popup_badge: settings.popup_badge || 'FLASH SALE',
        popup_title: settings.popup_title || 'Promo Spesial Raily Store!',
        popup_body: settings.popup_body || '',
        popup_cta_text: settings.popup_cta_text || 'Lihat Katalog Promo',
        popup_cta_url: settings.popup_cta_url || '#katalog',
        popup_frequency: settings.popup_frequency || 'session',
        popup_remove_image: false,
        popup_image_file: null,
    });

    useEffect(() => {
        return () => {
            if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
        };
    }, [localPreviewUrl]);

    const currentImage = form.data.popup_remove_image
        ? ''
        : localPreviewUrl || settings.popup_image || '';

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
        if (file) {
            setLocalPreviewUrl(URL.createObjectURL(file));
            form.setData((prev) => ({
                ...prev,
                popup_image_file: file,
                popup_remove_image: false,
            }));
        } else {
            setLocalPreviewUrl(null);
            form.setData('popup_image_file', null);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/admin/promo-popup', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setData('popup_image_file', null);
                form.setData('popup_remove_image', false);
            },
        });
    };

    const applyFlashSaleTemplate = () => {
        form.setData((prev) => ({
            ...prev,
            popup_enabled: true,
            popup_badge: 'FLASH SALE HARI INI',
            popup_title: 'Diskon Spesial Akun Premium!',
            popup_body:
                'Promo terbatas hari ini di Raily Store:\n• Netflix 1 Bulan Share: Rp 15.000\n• Canva Pro 1 Bulan: Rp 5.000\n• Viu Premium 1 Bulan: Rp 5.000\n\nStok promo terbatas, buruan order sebelum kehabisan!',
            popup_cta_text: 'Serbu Promo di Katalog',
            popup_cta_url: '#katalog',
        }));
    };

    const fillWhatsappCta = () => {
        const wa = String(settings.whatsapp_number || '6281200000000').replace(/\D+/g, '');
        form.setData((prev) => ({
            ...prev,
            popup_cta_text: 'Order Promo via WhatsApp',
            popup_cta_url: `https://wa.me/${wa}?text=${encodeURIComponent(
                'Halo Raily Store! Saya mau klaim promo Flash Sale yang ada di pop-up web ya!',
            )}`,
        }));
    };

    return (
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* LEFT: FULL CUSTOM EDITOR FORM */}
            <form
                onSubmit={handleSubmit}
                className="sticker-card space-y-5 rounded-[22px] p-5 sm:p-6 lg:col-span-7"
            >
                {/* Master ON/OFF Switch */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border-2 border-ink bg-canvas p-4">
                    <div>
                        <p className="font-display text-lg font-bold text-ink">
                            Status Pop-up Notifikasi
                        </p>
                        <p className="text-xs text-ink-muted">
                            {form.data.popup_enabled
                                ? 'AKTIF: Pengunjung akan melihat pop-up ini saat membuka web.'
                                : 'NONAKTIF: Pop-up tidak ditampilkan ke pengunjung.'}
                        </p>
                    </div>
                    <label
                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border-2 border-ink px-4 text-xs font-bold ${
                            form.data.popup_enabled
                                ? 'bg-[#E6F6EC] text-[#165B33]'
                                : 'bg-surface text-ink-muted'
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={form.data.popup_enabled}
                            onChange={(e) => form.setData('popup_enabled', e.target.checked)}
                            className="h-4 w-4 accent-cta"
                        />
                        <span>{form.data.popup_enabled ? 'Aktif (ON)' : 'Mati (OFF)'}</span>
                    </label>
                </div>

                {/* Quick Templates */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-ink-muted">Template cepat:</span>
                    <button
                        type="button"
                        onClick={applyFlashSaleTemplate}
                        className="sticker-btn rounded-[10px] bg-accent-gold px-3 py-1.5 text-xs font-bold text-ink"
                    >
                        Isi Contoh Flash Sale
                    </button>
                    <button
                        type="button"
                        onClick={fillWhatsappCta}
                        className="sticker-btn rounded-[10px] bg-blush px-3 py-1.5 text-xs font-bold text-ink"
                    >
                        Set Tombol ke WA Admin
                    </button>
                </div>

                {/* Mode Picker */}
                <div>
                    <span className="block text-xs font-bold uppercase tracking-wide text-ink">
                        Mode Tampilan Pop-up
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {MODE_OPTIONS.map((opt) => {
                            const active = form.data.popup_mode === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => form.setData('popup_mode', opt.id)}
                                    className={`rounded-[14px] border-2 p-3 text-left transition-all ${
                                        active
                                            ? 'border-ink bg-brand-pink text-ink shadow-[3px_3px_0_#4A1D2B]'
                                            : 'border-ink/25 bg-canvas text-ink-muted hover:border-ink hover:text-ink'
                                    }`}
                                >
                                    <span className="block text-xs font-bold">{opt.label}</span>
                                    <span className="mt-0.5 block text-[11px] leading-snug opacity-85">
                                        {opt.desc}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Image Upload Section (shown when mode includes image) */}
                {form.data.popup_mode !== 'text_only' && (
                    <div className="rounded-[16px] border-2 border-ink/20 bg-canvas p-4">
                        <label className="block text-xs font-bold uppercase text-ink">
                            Upload Gambar / Poster Promo (PNG, JPG, WEBP, maks 3MB)
                        </label>
                        <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp,.gif"
                            onChange={handleFileChange}
                            className="mt-2 w-full text-xs"
                        />
                        {currentImage && (
                            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                                <span className="truncate font-semibold text-ink-muted">
                                    Gambar terpasang
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
                                        setLocalPreviewUrl(null);
                                        form.setData((prev) => ({
                                            ...prev,
                                            popup_image_file: null,
                                            popup_remove_image: true,
                                        }));
                                    }}
                                    className="font-bold text-[#9E1C36] underline"
                                >
                                    Hapus Gambar
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Text Content Fields (shown when mode includes text) */}
                {form.data.popup_mode !== 'image_only' && (
                    <div className="space-y-3.5">
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div>
                                <label className="block text-xs font-bold uppercase text-ink">
                                    Label Badge (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={form.data.popup_badge}
                                    onChange={(e) => form.setData('popup_badge', e.target.value)}
                                    placeholder="FLASH SALE / PROMO"
                                    className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm font-semibold"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-ink">
                                    Judul Pop-up
                                </label>
                                <input
                                    type="text"
                                    value={form.data.popup_title}
                                    onChange={(e) => form.setData('popup_title', e.target.value)}
                                    placeholder="Flash Sale Akhir Pekan!"
                                    className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm font-semibold"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-ink">
                                Isi / Daftar Promo (Bisa Multi-Baris)
                            </label>
                            <textarea
                                rows="4"
                                value={form.data.popup_body}
                                onChange={(e) => form.setData('popup_body', e.target.value)}
                                placeholder="Tulis info flash sale, daftar harga promo, atau pengumuman toko di sini..."
                                className="mt-1 w-full rounded-[12px] border-2 border-ink bg-canvas p-3 text-sm leading-relaxed"
                            />
                        </div>
                    </div>
                )}

                {/* CTA Button & Frequency */}
                <div className="grid grid-cols-1 gap-3.5 border-t-2 border-dashed border-ink/20 pt-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-xs font-bold uppercase text-ink">
                            Teks Tombol Aksi (Opsional)
                        </label>
                        <input
                            type="text"
                            value={form.data.popup_cta_text}
                            onChange={(e) => form.setData('popup_cta_text', e.target.value)}
                            placeholder="Lihat Promo di Katalog"
                            className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-ink">
                            Link Tujuan Tombol
                        </label>
                        <input
                            type="text"
                            value={form.data.popup_cta_url}
                            onChange={(e) => form.setData('popup_cta_url', e.target.value)}
                            placeholder="#katalog, /produk/netflix-premium, atau https://wa.me/..."
                            className="mt-1 min-h-[42px] w-full rounded-[10px] border-2 border-ink bg-canvas px-3 text-sm"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold uppercase text-ink">
                        Frekuensi Tampil ke Pengunjung
                    </label>
                    <select
                        value={form.data.popup_frequency}
                        onChange={(e) => form.setData('popup_frequency', e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-[12px] border-2 border-ink bg-canvas px-3 text-sm font-bold text-ink"
                    >
                        <option value="session">
                            Sekali per sesi buka browser (nyaman, otomatis tampil lagi jika promo diupdate)
                        </option>
                        <option value="daily">Sekali per hari (24 jam)</option>
                        <option value="always">Selalu muncul setiap kali halaman dibuka / di-refresh</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={form.processing}
                    className="sticker-btn gold-shimmer min-h-[48px] w-full rounded-[12px] bg-cta px-6 text-sm font-bold text-white hover:bg-cta-hover disabled:opacity-60 sm:w-auto"
                >
                    {form.processing ? 'Menyimpan...' : 'Simpan Pop-up Promo'}
                </button>
            </form>

            {/* RIGHT: LIVE PREVIEW EXACTLY AS VISITORS SEE IT */}
            <div className="space-y-3 lg:sticky lg:top-8 lg:col-span-5">
                <div className="flex items-center justify-between">
                    <span className="inline-block rounded-[8px] border border-ink/25 bg-accent-gold px-2.5 py-0.5 text-[11px] font-bold uppercase text-ink">
                        Live Preview Pop-up
                    </span>
                    <span className="text-xs font-bold text-ink-muted">
                        Status: {form.data.popup_enabled ? 'Aktif' : 'Nonaktif'}
                    </span>
                </div>

                <div className="rounded-[26px] border-2 border-dashed border-ink/30 bg-ink/15 p-4">
                    <PromoPopupCard
                        mode={form.data.popup_mode}
                        badge={form.data.popup_badge}
                        title={form.data.popup_title}
                        body={form.data.popup_body}
                        image={currentImage}
                        ctaText={form.data.popup_cta_text}
                        ctaUrl={form.data.popup_cta_url}
                        isPreview
                    />
                </div>
            </div>
        </div>
    );
}
