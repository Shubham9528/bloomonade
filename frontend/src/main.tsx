import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { CartProvider } from './hooks/CartProvider';
import { WishlistProvider } from './hooks/WishlistProvider';
import { NavProvider } from './hooks/NavProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CartProvider>
      <WishlistProvider>
        <NavProvider>
          <App />
        </NavProvider>
      </WishlistProvider>
    </CartProvider>
  </StrictMode>,
);
