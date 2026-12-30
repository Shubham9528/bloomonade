export interface NavScrollState {
  currentY: number;
  previousY: number;
  currentlyVisible: boolean;
  isMenuOpen?: boolean;
  topThreshold?: number;
  deltaThreshold?: number;
}

export function getNextNavbarVisibility({
  currentY,
  previousY,
  currentlyVisible,
  isMenuOpen = false,
  topThreshold = 72,
  deltaThreshold = 6,
}: NavScrollState): boolean {
  if (isMenuOpen) return true;
  if (currentY <= topThreshold) return true;

  const delta = currentY - previousY;
  if (delta > deltaThreshold) {
    return false;
  }
  if (delta < -deltaThreshold) {
    return true;
  }
  return currentlyVisible;
}

export type ActivePage =
  | 'home'
  | 'about'
  | 'checkout'
  | 'product'
  | 'all-flavours'
  | 'contact';

export function resolvePageFromHash(hash: string): ActivePage {
  const normalized = hash.trim().toLowerCase();
  if (
    normalized === '#our-story' ||
    normalized === '#/our-story' ||
    normalized === '#about' ||
    normalized === '#/about'
  ) {
    return 'about';
  }
  if (
    normalized === '#all-flavours' ||
    normalized === '#/all-flavours' ||
    normalized === '#all-flavors' ||
    normalized === '#/all-flavors'
  ) {
    return 'all-flavours';
  }
  if (
    normalized === '#contact' ||
    normalized === '#/contact' ||
    normalized === '#contact-us' ||
    normalized === '#/contact-us'
  ) {
    return 'contact';
  }
  if (
    normalized === '#checkout' ||
    normalized === '#/checkout'
  ) {
    return 'checkout';
  }
  if (normalized.startsWith('#product/') || normalized.startsWith('#/product/')) {
    return 'product';
  }
  return 'home';
}

export function resolveProductIdFromHash(hash: string): string | null {
  const trimmed = hash.trim();
  const match = /^#\/?product\/([a-z0-9-]+)$/i.exec(trimmed);
  return match ? match[1].toLowerCase() : null;
}

export function getHashForPage(page: ActivePage, productId?: string | null): string {
  if (page === 'about') return '#our-story';
  if (page === 'checkout') return '#checkout';
  if (page === 'all-flavours') return '#all-flavours';
  if (page === 'contact') return '#contact';
  if (page === 'product' && productId) return `#product/${productId}`;
  return '#top';
}
