import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { CartProvider } from './hooks/CartProvider';
import { WishlistProvider } from './hooks/WishlistProvider';
import { AuthProvider } from './hooks/AuthProvider';
import { NavProvider } from './hooks/NavProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CartProvider>
      <WishlistProvider>
        <AuthProvider>
          <NavProvider>
            <App />
          </NavProvider>
        </AuthProvider>
      </WishlistProvider>
    </CartProvider>
  </StrictMode>,
);
