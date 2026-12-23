import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/overlays/CartDrawer';
import { ProductModal } from './components/overlays/ProductModal';
import { SearchModal } from './components/overlays/SearchModal';
import { PolicyModal } from './components/overlays/PolicyModal';
import { PrApplicationModal } from './components/overlays/PrApplicationModal';
import { HomePage } from './components/pages/HomePage';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';
import { LoginPage } from './components/pages/LoginPage';
import { AllFlavoursPage } from './components/pages/AllFlavoursPage';
import { ProductPage } from './components/pages/ProductPage';
import { useCart } from './hooks/useCart';
import { useWishlist } from './hooks/useWishlist';
import { useAuth } from './hooks/useAuth';
import { useNav } from './hooks/useNav';
import type { CanVariant, PolicyItem, ProductItem } from './data/folkData';
import { TOP_TEN_FLAVOURS, FEATURED_LEMONADES } from './data/folkData';

const ALL_PRODUCTS: ReadonlyArray<ProductItem> = [...TOP_TEN_FLAVOURS, ...FEATURED_LEMONADES];

function findProductByVariant(variant: CanVariant): ProductItem | undefined {
  return ALL_PRODUCTS.find((p) => p.variant === variant);
}

function App() {
  const { cart, itemCount, addToCart, updateQuantity } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user, login, logout } = useAuth();
  const {
    activePage,
    activeProductId,
    navigateToPage,
    navigateToProduct,
    goHome,
  } = useNav();

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedProductVariant, setSelectedProductVariant] = useState<CanVariant | null>(null);
  const [prModalOpen, setPrModalOpen] = useState(false);
  const [openPolicy, setOpenPolicy] = useState<PolicyItem | null>(null);

  // Scroll to top when navigating between pages (matches Bloomonade behavior)
  useEffect(() => {
    if (
      activePage === 'login' ||
      activePage === 'about' ||
      activePage === 'product' ||
      activePage === 'all-flavours' ||
      activePage === 'contact'
    ) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activePage, activeProductId]);

  const handleOpenProductPage = useCallback(
    (product: ProductItem) => {
      navigateToProduct(product.variant);
    },
    [navigateToProduct]
  );

  const handleQuickViewProduct = useCallback((product: ProductItem) => {
    setSelectedProductVariant(product.variant);
  }, []);

  const handleSeeAllFlavours = useCallback(() => {
    navigateToPage('all-flavours');
  }, [navigateToPage]);

  const handleApplyPrClick = useCallback(() => {
    setPrModalOpen(true);
  }, []);

  const handleShopNow = useCallback(() => {
    navigateToPage('all-flavours');
  }, [navigateToPage]);

  const handleBackHome = useCallback(() => {
    goHome();
  }, [goHome]);

  const handleExploreFlavors = useCallback(() => {
    navigateToPage('all-flavours');
  }, [navigateToPage]);

  const handleAddToCartFromModal = useCallback(
    (product: ProductItem) => {
      addToCart(product, 1);
      setCartOpen(true);
    },
    [addToCart]
  );

  const handleUpdateQty = useCallback(
    (productId: string, nextQty: number) => {
      updateQuantity(productId, nextQty);
    },
    [updateQuantity]
  );

  const handleCheckout = useCallback(() => {
    setCartOpen(false);
  }, []);

  const handleClosePolicy = useCallback(() => {
    setOpenPolicy(null);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'about':
        return (
          <>
            <main className="flex-1 w-full">
              <AboutPage onExploreFlavors={handleExploreFlavors} onBackHome={handleBackHome} />
            </main>
            <Footer
              onGoHome={handleBackHome}
              onOpenShopNow={() => navigateToPage('all-flavours')}
              onOpenAbout={() => navigateToPage('about')}
              onOpenContact={() => navigateToPage('contact')}
            />
          </>
        );
      case 'contact':
        return (
          <>
            <main className="flex-1 w-full">
              <ContactPage onBackHome={handleBackHome} onExploreFlavors={handleExploreFlavors} />
            </main>
            <Footer
              onGoHome={handleBackHome}
              onOpenShopNow={() => navigateToPage('all-flavours')}
              onOpenAbout={() => navigateToPage('about')}
              onOpenContact={() => navigateToPage('contact')}
            />
          </>
        );
      case 'login':
        return (
          <main className="flex-1 w-full flex flex-col bg-[#FAF5EC]">
            <LoginPage
              user={user}
              onLoginSuccess={login}
              onLogout={logout}
              onBackHome={handleBackHome}
              onExploreFlavors={handleExploreFlavors}
            />
          </main>
        );
      case 'all-flavours':
        return (
          <>
            <main className="flex-1 w-full">
              <AllFlavoursPage
                onBackHome={handleBackHome}
                onOpenProductPage={handleOpenProductPage}
                onQuickViewProduct={handleQuickViewProduct}
              />
            </main>
            <Footer
              onGoHome={handleBackHome}
              onOpenShopNow={() => navigateToPage('all-flavours')}
              onOpenAbout={() => navigateToPage('about')}
              onOpenContact={() => navigateToPage('contact')}
            />
          </>
        );
      case 'product':
        if (!activeProductId) {
          return (
            <main className="flex-1 w-full flex flex-col items-center justify-center text-center py-20">
              <h2 className="text-2xl font-serif text-[#111111]">Product not found</h2>
              <button
                type="button"
                onClick={handleBackHome}
                className="mt-6 inline-flex items-center gap-2 bg-[#3D8A9C] text-white px-6 py-3 rounded-full font-medium hover:opacity-90 transition"
              >
                Back Home
              </button>
            </main>
          );
        }
        return (
          <>
            <main className="flex-1 w-full">
              <ProductPage
                product={
                  selectedProductVariant
                    ? (findProductByVariant(selectedProductVariant) ??
                      TOP_TEN_FLAVOURS[0])
                    : TOP_TEN_FLAVOURS[0]
                }
                isWishlisted={isInWishlist(selectedProductVariant as CanVariant)}
                onToggleWishlist={(productId: string) =>
                  toggleWishlist(productId as CanVariant)
                }
                onAddToCart={(product, qty, openCart) => {
                  addToCart(product, qty);
                  if (openCart) setCartOpen(true);
                }}
                onBackHome={handleBackHome}
                onBackToBestSellers={handleSeeAllFlavours}
                onSelectProductPage={handleOpenProductPage}
                onQuickViewProduct={handleQuickViewProduct}
              />
            </main>
            <Footer
              onGoHome={handleBackHome}
              onOpenShopNow={() => navigateToPage('all-flavours')}
              onOpenAbout={() => navigateToPage('about')}
              onOpenContact={() => navigateToPage('contact')}
            />
          </>
        );
      case 'home':
      default:
        return (
          <>
            <main className="flex-1 w-full">
              <HomePage
                onOpenProductPage={handleOpenProductPage}
                onQuickViewProduct={handleQuickViewProduct}
                onSeeAllFlavours={handleSeeAllFlavours}
                onApplyPrClick={handleApplyPrClick}
                onShopNow={handleShopNow}
              />
            </main>
            <Footer
              onGoHome={handleBackHome}
              onOpenShopNow={() => navigateToPage('all-flavours')}
              onOpenAbout={() => navigateToPage('about')}
              onOpenContact={() => navigateToPage('contact')}
            />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#3D8A9C]">
      <Header
        cartCount={itemCount}
        isAboutActive={activePage === 'about'}
        isShopNowActive={activePage === 'all-flavours'}
        isContactActive={activePage === 'contact'}
        isAccountActive={activePage === 'login'}
        onGoHome={handleBackHome}
        onOpenAbout={() => navigateToPage('about')}
        onOpenShopNow={() => navigateToPage('all-flavours')}
        onOpenContact={() => navigateToPage('contact')}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => navigateToPage('login')}
      />
      {renderPage()}

      {/* Overlays — always mounted, controlled by state */}
      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onQuickAdd={handleAddToCartFromModal}
        onCheckout={handleCheckout}
      />
      <ProductModal
        product={
          selectedProductVariant ? findProductByVariant(selectedProductVariant) ?? null : null
        }
        onClose={() => setSelectedProductVariant(null)}
        onAddToCart={(product, qty) => {
          addToCart(product, qty);
          setCartOpen(true);
          setSelectedProductVariant(null);
        }}
      />
      <SearchModal
        open={searchOpen}
        cartCount={itemCount}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={handleOpenProductPage}
        onAddToCart={handleAddToCartFromModal}
        onOpenCart={() => setCartOpen(true)}
      />
      <PolicyModal policy={openPolicy} onClose={handleClosePolicy} />
      <PrApplicationModal
        open={prModalOpen}
        onClose={() => setPrModalOpen(false)}
      />
    </div>
  );
}

export default App;
