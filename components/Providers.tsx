'use client';

import { ReactNode } from 'react';
import { CartProvider } from '@/lib/cart-context';
import { FavoritesProvider } from '@/lib/favorites-context';
import { SaleProvider } from '@/lib/sale-context';
import { ChristmasProvider } from '@/lib/christmas-context';
import { DealProvider } from '@/lib/deal-context';
import ChristmasOverlay from './ChristmasOverlay';

export default function Providers({ serverNow, children }: { serverNow: number; children: ReactNode }) {
  return (
    <SaleProvider serverNow={serverNow}>
      <ChristmasProvider serverNow={serverNow}>
        <DealProvider serverNow={serverNow}>
          <FavoritesProvider>
            <CartProvider>
              {children}
              <ChristmasOverlay />
            </CartProvider>
          </FavoritesProvider>
        </DealProvider>
      </ChristmasProvider>
    </SaleProvider>
  );
}
