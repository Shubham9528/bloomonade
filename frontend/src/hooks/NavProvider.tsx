import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ActivePage } from '../utils/navScroll';
import { getHashForPage, resolvePageFromHash, resolveProductIdFromHash } from '../utils/navScroll';
import { NavContext, type NavContextType } from './useNav';

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<ActivePage>(() =>
    resolvePageFromHash(window.location.hash)
  );
  const [activeProductId, setActiveProductId] = useState<string | null>(() => {
    const page = resolvePageFromHash(window.location.hash);
    return page === 'product' ? resolveProductIdFromHash(window.location.hash) : null;
  });

  const handleHashChange = useCallback(() => {
    const hash = window.location.hash;
    const page = resolvePageFromHash(hash);
    const productId = page === 'product' ? resolveProductIdFromHash(hash) : null;
    setActivePage(page);
    setActiveProductId(productId);
  }, []);

  useEffect(() => {
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, [handleHashChange]);

  const navigateToPage = useCallback(
    (page: ActivePage, productId?: string | null) => {
      const hash = getHashForPage(page, productId ?? null);
      window.location.hash = hash;
    },
    []
  );

  const navigateToProduct = useCallback((productId: string) => {
    window.location.hash = `#product/${productId}`;
  }, []);

  const goHome = useCallback(() => {
    window.location.hash = '#top';
  }, []);

  const value: NavContextType = useMemo(
    () => ({ activePage, activeProductId, navigateToPage, navigateToProduct, goHome }),
    [activePage, activeProductId, navigateToPage, navigateToProduct, goHome]
  );

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}
