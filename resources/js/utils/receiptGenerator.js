import { formatRupiah } from '../data/catalog';

function formatDateId(ymd) {
    if (!ymd) return '-';
    const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(dt);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
            lines.push(current);
            current = word;
        } else {
            current = test;
        }
    }
    if (current) lines.push(current);
    return lines;
}

function loadImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}

/**
 * Generates an HD Kawaii Tactile branded receipt PNG (Blob + DataURL) for Raily Store.
 */
export async function generateReceiptImage(warranty, storeName = 'Raily Store', siteUrl = 'railystore.web.id') {
    const width = 1080;
    const height = warranty.account_info ? 1420 : 1260;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // 1. Warm Cream Background + Decorative Blush Circles
    ctx.fillStyle = '#FFF5E8';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#FFE2E6';
    ctx.beginPath();
    ctx.arc(width - 60, 80, 220, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 138, 157, 0.22)';
    ctx.beginPath();
    ctx.arc(80, height - 90, 200, 0, Math.PI * 2);
    ctx.fill();

    // 2. Main Sticker Card Container (with hard Espresso Plum offset shadow)
    const cardX = 64;
    const cardY = 64;
    const cardW = width - 128;
    const cardH = height - 128;

    // Hard offset shadow
    drawRoundedRect(ctx, cardX + 14, cardY + 14, cardW, cardH, 40);
    ctx.fillStyle = '#4A1D2B';
    ctx.fill();

    // White card surface
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#4A1D2B';
    ctx.stroke();

    // 3. Top Header Band (Soft Blush)
    ctx.save();
    drawRoundedRect(ctx, cardX + 3, cardY + 3, cardW - 6, 250, 36);
    ctx.clip();
    ctx.fillStyle = '#FFE2E6';
    ctx.fillRect(cardX, cardY, cardW, 250);
    ctx.restore();

    // Header bottom border
    ctx.beginPath();
    ctx.moveTo(cardX, cardY + 250);
    ctx.lineTo(cardX + cardW, cardY + 250);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#4A1D2B';
    ctx.stroke();

    // Logo Circle
    const logoImg = await loadImage('/images/raily-logo.jpg');
    const logoCx = cardX + 122;
    const logoCy = cardY + 125;
    const logoR = 66;

    // Logo shadow
    ctx.beginPath();
    ctx.arc(logoCx + 5, logoCy + 5, logoR, 0, Math.PI * 2);
    ctx.fillStyle = '#4A1D2B';
    ctx.fill();

    if (logoImg) {
        const srcSize = Math.min(logoImg.naturalWidth, logoImg.naturalHeight);
        const sx = (logoImg.naturalWidth - srcSize) / 2;
        const sy = (logoImg.naturalHeight - srcSize) / 2;

        ctx.save();
        ctx.beginPath();
        ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(
            logoImg,
            sx,
            sy,
            srcSize,
            srcSize,
            logoCx - logoR,
            logoCy - logoR,
            logoR * 2,
            logoR * 2,
        );
        ctx.restore();
    } else {
        ctx.beginPath();
        ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
        ctx.fillStyle = '#F48A9D';
        ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#4A1D2B';
    ctx.stroke();

    // Brand Name & Subtitle
    ctx.fillStyle = '#4A1D2B';
    ctx.font = '700 54px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(storeName, cardX + 216, cardY + 115);

    ctx.fillStyle = '#7A4454';
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Pusat Akun Premium Murah & Bergaransi', cardX + 218, cardY + 158);

    const hasWarranty = warranty.has_warranty !== false;

    // Stamp Pill ("LUNAS & BERGARANSI" vs "LUNAS · NO GARANSI")
    const badgeX = cardX + 218;
    const badgeY = cardY + 180;
    const badgeW = hasWarranty ? 325 : 335;
    const badgeH = 46;
    drawRoundedRect(ctx, badgeX + 4, badgeY + 4, badgeW, badgeH, 14);
    ctx.fillStyle = '#4A1D2B';
    ctx.fill();
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 14);
    ctx.fillStyle = hasWarranty ? '#FFD369' : '#FFF5E8';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4A1D2B';
    ctx.stroke();

    ctx.fillStyle = '#4A1D2B';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
        hasWarranty ? '★  LUNAS & BERGARANSI' : '✓  LUNAS · NO GARANSI',
        badgeX + 22,
        badgeY + 31,
    );

    // 4. Receipt Title + Code Box
    let y = cardY + 315;
    ctx.fillStyle = '#7A4454';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
        hasWarranty ? 'BUKTI PEMBELIAN & GARANSI RESMI' : 'BUKTI PEMBELIAN RESMI',
        cardX + 56,
        y,
    );

    // Code box
    y += 26;
    drawRoundedRect(ctx, cardX + 56, y, cardW - 112, 92, 20);
    ctx.fillStyle = '#FFF5E8';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4A1D2B';
    ctx.stroke();

    ctx.fillStyle = '#7A4454';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(hasWarranty ? 'KODE GARANSI' : 'KODE TRANSAKSI', cardX + 86, y + 36);

    ctx.fillStyle = '#C63D5C';
    ctx.font = '700 36px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(warranty.warranty_code, cardX + 86, y + 76);

    // 5. Detail Rows
    y += 145;
    const rows = [
        ['Nama Pembeli', warranty.customer_name],
        ['No. WhatsApp', warranty.customer_whatsapp],
        ['Produk', warranty.product_name],
        ['Paket / Durasi', warranty.variant_label],
        ['Tanggal Beli', formatDateId(warranty.purchased_at)],
    ];

    for (const [label, value] of rows) {
        ctx.fillStyle = '#7A4454';
        ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(label, cardX + 56, y);

        ctx.fillStyle = '#4A1D2B';
        ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(String(value || '-'), cardX + cardW - 56, y);
        ctx.textAlign = 'left';

        y += 22;
        ctx.beginPath();
        ctx.setLineDash([8, 8]);
        ctx.moveTo(cardX + 56, y);
        ctx.lineTo(cardX + cardW - 56, y);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(74, 29, 43, 0.18)';
        ctx.stroke();
        ctx.setLineDash([]);
        y += 46;
    }

    // 6. Highlighted Expiry Date / No Warranty + Total Price Box
    drawRoundedRect(ctx, cardX + 56, y, cardW - 112, 134, 24);
    ctx.fillStyle = hasWarranty ? '#F48A9D' : '#FFE2E6';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#4A1D2B';
    ctx.stroke();

    ctx.fillStyle = '#4A1D2B';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(hasWarranty ? 'GARANSI AKTIF SAMPAI' : 'STATUS GARANSI', cardX + 86, y + 48);
    ctx.font = '700 36px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
        hasWarranty ? formatDateId(warranty.expires_at) : 'Tanpa Garansi',
        cardX + 86,
        y + 100,
    );

    ctx.textAlign = 'right';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('TOTAL BAYAR', cardX + cardW - 86, y + 48);
    ctx.font = '700 40px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(formatRupiah(warranty.price), cardX + cardW - 86, y + 102);
    ctx.textAlign = 'left';

    y += 168;

    // 7. Optional Account Info Box
    if (warranty.account_info) {
        drawRoundedRect(ctx, cardX + 56, y, cardW - 112, 126, 20);
        ctx.fillStyle = '#FFF5E8';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#4A1D2B';
        ctx.stroke();

        ctx.fillStyle = '#7A4454';
        ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText('INFO AKUN', cardX + 84, y + 40);

        ctx.fillStyle = '#4A1D2B';
        ctx.font = '700 24px ui-monospace, SFMono-Regular, Menlo, monospace';
        const lines = wrapText(ctx, warranty.account_info, cardW - 170).slice(0, 2);
        lines.forEach((line, i) => {
            ctx.fillText(line, cardX + 84, y + 78 + i * 32);
        });
        y += 156;
    }

    // 8. Footer Note
    ctx.fillStyle = '#7A4454';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
        hasWarranty
            ? 'Simpan struk ini sebagai bukti klaim garansi resmi.'
            : 'Pembelian ini tercatat tanpa layanan garansi.',
        width / 2,
        cardY + cardH - 76,
    );
    ctx.fillStyle = '#4A1D2B';
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
        `${siteUrl.replace(/^https?:\/\//, '')}  •  Terima kasih sudah berbelanja!`,
        width / 2,
        cardY + cardH - 38,
    );
    ctx.textAlign = 'left';

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));

    return {
        dataUrl,
        blob,
        filename: `Struk-${warranty.warranty_code}.png`,
    };
}
