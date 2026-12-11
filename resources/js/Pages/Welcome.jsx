import { Head } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import CartDrawer from '../components/CartDrawer';
import CatalogSection from '../components/CatalogSection';
import FaqSection from '../components/FaqSection';
import Footer from '../components/Footer';
import HeroSection from '../components/HeroSection';
import Navbar from '../components/Navbar';
import OrderGuideSection from '../components/OrderGuideSection';
import ProductDetailModal from '../components/ProductDetailModal';
import PromoPopup from '../components/PromoPopup';

export default function Welcome({ categories, products, storeSettings, initialProductSlug }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [cartItems, setCartItems] = useState([]);
    const [cartOpen, setCartOpen] = useState(false);
    const [detailState, setDetailState] = useState(() => {
        if (initialProductSlug && Array.isArray(products)) {
            const matched = products.find((p) => p.id === initialProductSlug);
            if (matched) {
                return { product: matched, variantId: matched.variants?.[0]?.id || null };
            }
        }
        return { product: null, variantId: null };
    });
    const [toastMessage, setToastMessage] = useState('');

    const whatsappNumber = storeSettings?.whatsapp_number;
    const storeName = storeSettings?.store_name || 'Raily Store';
    const baseSeoTitle = storeSettings?.seo_title || 'Raily Store - Pusat Akun Premium Murah';
    const activeTitle = detailState.product
        ? `${detailState.product.name} Murah - ${storeName}`
        : baseSeoTitle;

    const handleOpenDetail = useCallback((product, variantId) => {
        setDetailState({ product, variantId });
        const targetPath = `/produk/${product.id}`;
        if (window.location.pathname !== targetPath) {
            window.history.pushState({ productSlug: product.id }, '', targetPath);
        }
    }, []);

    const handleCloseDetail = useCallback(() => {
        setDetailState({ product: null, variantId: null });
        if (window.location.pathname.startsWith('/produk/')) {
            window.history.pushState({}, '', '/');
        }
    }, []);

    useEffect(() => {
        const onPopState = () => {
            const match = window.location.pathname.match(/^\/produk\/([^/]+)$/);
            if (match && Array.isArray(products)) {
                const found = products.find((p) => p.id === match[1]);
                if (found) {
                    setDetailState({ product: found, variantId: found.variants?.[0]?.id || null });
                    return;
                }
            }
            setDetailState({ product: null, variantId: null });
        };
        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, [products]);

    const totalCartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

    const showToast = useCallback((message) => {
        setToastMessage(message);
        window.clearTimeout(window.__railyToastTimer);
        window.__railyToastTimer = window.setTimeout(() => {
            setToastMessage('');
        }, 2400);
    }, []);

    const handleAddToCart = useCallback(
        (product, variant, qty = 1) => {
            setCartItems((prev) => {
                const idx = prev.findIndex(
                    (item) => item.product.id === product.id && item.variant.id === variant.id,
                );
                if (idx > -1) {
                    const next = [...prev];
                    next[idx] = { ...next[idx], qty: next[idx].qty + qty };
                    return next;
                }
                return [...prev, { product, variant, qty }];
            });
            showToast(`${product.name} (${variant.label}) ditambahkan ke keranjang`);
        },
        [showToast],
    );

    const handleUpdateQty = useCallback((productId, variantId, delta) => {
        setCartItems((prev) =>
            prev
                .map((item) =>
                    item.product.id === productId && item.variant.id === variantId
                        ? { ...item, qty: item.qty + delta }
                        : item,
                )
                .filter((item) => item.qty > 0),
        );
    }, []);

    const handleRemoveItem = useCallback((productId, variantId) => {
        setCartItems((prev) =>
            prev.filter(
                (item) => !(item.product.id === productId && item.variant.id === variantId),
            ),
        );
    }, []);

    const handleClearCart = useCallback(() => {
        setCartItems([]);
    }, []);

    return (
        <>
            <Head title={activeTitle} />

            <div className="min-h-screen bg-canvas text-ink">
                <Navbar cartCount={totalCartCount} onOpenCart={() => setCartOpen(true)} />

                <main>
                    <HeroSection onQuickSearch={(q) => setSearchQuery(q)} />

                    <CatalogSection
                        categories={categories}
                        products={products}
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        onOpenDetail={handleOpenDetail}
                        onQuickAdd={(product, variant) => handleAddToCart(product, variant, 1)}
                    />

                    <OrderGuideSection />

                    <FaqSection />
                </main>

                <Footer storeSettings={storeSettings} />
            </div>

            <ProductDetailModal
                product={detailState.product}
                initialVariantId={detailState.variantId}
                whatsappNumber={whatsappNumber}
                onClose={handleCloseDetail}
                onAddToCart={handleAddToCart}
            />

            <CartDrawer
                isOpen={cartOpen}
                items={cartItems}
                whatsappNumber={whatsappNumber}
                onClose={() => setCartOpen(false)}
                onOpen={() => setCartOpen(true)}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
            />

            <PromoPopup
                storeSettings={storeSettings}
                suppress={Boolean(initialProductSlug)}
            />

            {/* Tactile Toast Notification */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        role="status"
                        aria-live="polite"
                        initial={{ opacity: 0, y: 24, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="fixed right-4 bottom-20 z-50 max-w-sm rounded-[14px] border-2 border-ink bg-accent-gold px-4 py-3 text-xs font-bold text-ink shadow-[4px_4px_0_#4A1D2B] lg:bottom-6 lg:text-sm"
                    >
                        {toastMessage}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
