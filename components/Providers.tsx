'use client';

import { ReactNode } from 'react';
import { CartProvider } from '@/lib/cart-context';
import { FavoritesProvider } from '@/lib/favorites-context';
import { SaleProvider } from '@/lib/sale-context';

export default function Providers({ serverNow, children }: { serverNow: number; children: ReactNode }) {
  return (
    <SaleProvider serverNow={serverNow}>
      <FavoritesProvider>
        <CartProvider>{children}</CartProvider>
      </FavoritesProvider>
    </SaleProvider>
  );
}
