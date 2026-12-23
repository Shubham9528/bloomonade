import { createContext, useContext } from 'react';
import type { ActivePage } from '../utils/navScroll';

export interface NavContextType {
  activePage: ActivePage;
  activeProductId: string | null;
  navigateToPage: (page: ActivePage, productId?: string | null) => void;
  navigateToProduct: (productId: string) => void;
  goHome: () => void;
}

export const NavContext = createContext<NavContextType | undefined>(undefined);

export function useNav() {
  const ctx = useContext(NavContext);
  if (!ctx) {
    throw new Error('useNav must be used within a NavProvider');
  }
  return ctx;
}
