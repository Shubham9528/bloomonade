import { useEffect, useRef, useState } from 'react';
import { Mail, Menu, Search, ShoppingBag, ShoppingCart, User, X } from 'lucide-react';
import { getNextNavbarVisibility } from '../../utils/navScroll';

interface HeaderProps {
  cartCount: number;
  isAboutActive?: boolean;
  isShopNowActive?: boolean;
  isContactActive?: boolean;
  isAccountActive?: boolean;
  onGoHome?: () => void;
  onOpenAbout: () => void;
  onOpenShopNow?: () => void;
  onOpenContact?: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}

export function Header({
  cartCount,
  isAboutActive = false,
  isShopNowActive = false,
  isContactActive = false,
  isAccountActive = false,
  onGoHome,
  onOpenAbout,
  onOpenShopNow,
  onOpenContact,
  onOpenSearch,
  onOpenCart,
  onOpenAccount,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const prevY = lastScrollY.current;
      lastScrollY.current = currentY;

      setIsScrolled(currentY > 12);
      setNavVisible((prevVisible) =>
        getNextNavbarVisibility({
          currentY,
          previousY: prevY,
          currentlyVisible: prevVisible,
          isMenuOpen: mobileOpen,
        })
      );
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (action?: () => void) => {
    setMobileOpen(false);
    action?.();
  };

  return (
    <>
      <header
        data-nav-visible={navVisible ? 'true' : 'false'}
        data-nav-scrolled={isScrolled ? 'true' : 'false'}
        onFocusCapture={() => setNavVisible(true)}
        className={`w-full bg-[#3D8A9C] sticky top-0 z-40 transition-transform duration-300 ease-out will-change-transform ${
          navVisible
            ? "translate-y-0 before:content-[''] before:absolute before:-top-[2px] before:inset-x-0 before:h-[2px] before:bg-[#3D8A9C] before:pointer-events-none"
            : '-translate-y-full pointer-events-none'
        } ${
          isScrolled && navVisible
            ? 'shadow-[0_6px_24px_rgba(17,17,17,0.16)] border-b border-white/15'
            : ''
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-3 sm:px-8 lg:px-12 py-2 lg:pt-5 lg:pb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 lg:gap-6">
          {/* Mobile / Tablet Left Menu Trigger */}
          <div className="flex items-center justify-self-start lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="w-10 h-11 rounded-full text-white flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" strokeWidth={2} />
              ) : (
                <Menu className="w-6 h-6" strokeWidth={2} />
              )}
            </button>
          </div>

          {/* Desktop Left Navigation: Our Story, Shop Now & Search */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center justify-start gap-2.5 xl:gap-3.5">
            <button
              type="button"
              onClick={onOpenAbout}
              aria-current={isAboutActive ? 'page' : undefined}
              className={`px-5 xl:px-6 py-2 rounded-full border border-white/65 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                isAboutActive
                  ? 'bg-white text-[#3D8A9C]'
                  : 'text-white hover:bg-white hover:text-[#3D8A9C]'
              }`}
            >
              Our Story
            </button>
            <button
              type="button"
              onClick={() => onOpenShopNow?.()}
              aria-current={isShopNowActive ? 'page' : undefined}
              className={`px-5 xl:px-6 py-2 rounded-full border border-white/65 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                isShopNowActive
                  ? 'bg-white text-[#3D8A9C]'
                  : 'text-white hover:bg-white hover:text-[#3D8A9C]'
              }`}
            >
              Shop Now
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search products"
              className="px-4 xl:px-5 py-2 rounded-full border border-white/65 text-white text-[13px] font-medium whitespace-nowrap shrink-0 hover:bg-white hover:text-[#3D8A9C] transition-colors duration-200 cursor-pointer inline-flex items-center gap-2"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Search</span>
            </button>
          </nav>

          {/* Center Brand Wordmark */}
          <div className="flex items-center justify-center justify-self-center">
            <a
              href="#top"
              aria-label="Bloomonade"
              onClick={(e) => {
                if (onGoHome) {
                  e.preventDefault();
                  setMobileOpen(false);
                  onGoHome();
                }
              }}
              className="inline-flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity py-1"
            >
              <img
                src="/assets/bloomonade-wordmark.png"
                alt="Bloomonade"
                referrerPolicy="no-referrer"
                className="h-[18px] min-[380px]:h-[21px] sm:h-[25px] lg:h-[24px] w-auto block object-contain select-none"
              />
            </a>
          </div>

          {/* Desktop Right Navigation: Contact, Cart & Account */}
          <nav aria-label="Secondary navigation" className="hidden lg:flex items-center justify-end gap-2.5 xl:gap-3.5">
            <button
              type="button"
              onClick={() => onOpenContact?.()}
              aria-current={isContactActive ? 'page' : undefined}
              className={`px-4 xl:px-5 py-2 rounded-full border border-white/65 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer inline-flex items-center gap-2 ${
                isContactActive
                  ? 'bg-white text-[#3D8A9C]'
                  : 'text-white hover:bg-white hover:text-[#3D8A9C]'
              }`}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Contact</span>
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart (${cartCount} items)`}
              className="px-4 xl:px-5 py-2 rounded-full border border-white/65 text-white text-[13px] font-medium whitespace-nowrap shrink-0 hover:bg-white hover:text-[#3D8A9C] transition-colors duration-200 cursor-pointer inline-flex items-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5D8BC] text-[#111111] text-[11px] font-bold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onOpenAccount}
              aria-current={isAccountActive ? 'page' : undefined}
              className={`px-4 xl:px-5 py-2 rounded-full border border-white/65 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer inline-flex items-center gap-2 ${
                isAccountActive
                  ? 'bg-white text-[#3D8A9C]'
                  : 'text-white hover:bg-white hover:text-[#3D8A9C]'
              }`}
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>Account</span>
            </button>
          </nav>

          {/* Mobile / Tablet Right Search & Cart Icon Buttons */}
          <div className="flex items-center justify-self-end gap-0.5 lg:hidden">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search products"
              className="w-10 h-11 rounded-full text-white flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-[21px] h-[21px]" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart (${cartCount} items)`}
              className="relative w-10 h-11 rounded-full text-white flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-[21px] h-[21px]" strokeWidth={2} aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5D8BC] text-[#111111] text-[11px] font-bold leading-none tabular-nums ring-2 ring-[#3D8A9C]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Left Slide-Over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileOpen(false);
            }
          }}
          className="fixed inset-0 z-50 lg:hidden flex bg-black/45 animate-backdrop-in"
        >
          <div className="w-[88vw] max-w-[360px] h-full bg-[#3D8A9C] text-white flex flex-col justify-between shadow-2xl overflow-y-auto overscroll-contain animate-drawer-left-in">
            <div>
              {/* Drawer Header Bar */}
              <div className="px-3 sm:px-6 py-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="flex items-center justify-self-start">
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-10 h-11 rounded-full text-white flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-6 h-6" strokeWidth={2} />
                  </button>
                </div>

                <div className="flex items-center justify-center justify-self-center">
                  <a
                    href="#top"
                    aria-label="Bloomonade"
                    onClick={(e) => {
                      if (onGoHome) {
                        e.preventDefault();
                        setMobileOpen(false);
                        onGoHome();
                      } else {
                        setMobileOpen(false);
                      }
                    }}
                    className="inline-flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity py-1"
                  >
                    <img
                      src="/assets/bloomonade-wordmark.png"
                      alt="Bloomonade"
                      referrerPolicy="no-referrer"
                      className="h-[18px] min-[380px]:h-[21px] sm:h-[25px] w-auto block object-contain select-none"
                    />
                  </a>
                </div>

                <div className="w-10 h-11 justify-self-end" aria-hidden="true" />
              </div>

              {/* Left-Aligned Navigation Links */}
              <nav aria-label="Mobile navigation links" className="px-6 pt-8 pb-6 flex flex-col items-start gap-5">
                <button
                  type="button"
                  onClick={() => handleNavClick(onOpenAbout)}
                  aria-current={isAboutActive ? 'page' : undefined}
                  className={`w-full text-left text-[19px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer ${
                    isAboutActive ? 'text-[#F5D8BC]' : 'text-white hover:text-[#F5D8BC]'
                  }`}
                >
                  Our Story
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick(onOpenShopNow)}
                  aria-current={isShopNowActive ? 'page' : undefined}
                  className={`w-full text-left text-[19px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer ${
                    isShopNowActive ? 'text-[#F5D8BC]' : 'text-white hover:text-[#F5D8BC]'
                  }`}
                >
                  Shop Now
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick(onOpenContact)}
                  aria-current={isContactActive ? 'page' : undefined}
                  className={`w-full text-left text-[19px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer ${
                    isContactActive ? 'text-[#F5D8BC]' : 'text-white hover:text-[#F5D8BC]'
                  }`}
                >
                  Contact
                </button>
              </nav>
            </div>

            {/* Bottom Account Action */}
            <div className="px-6 pb-8 pt-6 border-t border-white/15">
              <p className="text-[18px] font-semibold text-white mb-4">Account</p>
              <button
                type="button"
                onClick={() => handleNavClick(onOpenAccount)}
                aria-current={isAccountActive ? 'page' : undefined}
                className={`w-full py-3.5 px-5 rounded-full text-[13px] font-semibold tracking-[0.04em] uppercase transition-colors cursor-pointer inline-flex items-center justify-center gap-2 ${
                  isAccountActive
                    ? 'bg-white text-[#3D8A9C]'
                    : 'bg-[#111111] text-white hover:bg-[#111111]/85'
                }`}
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>Account</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
