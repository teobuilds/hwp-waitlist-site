'use client';

import { getProduct } from './products';
import { getPricing } from './sale';
import { useSaleActive } from './sale-context';
import { useDealActive } from './deal-context';
import { isDealEligible, isValidGift, type GiftSelection } from './deal';
import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';

export type CartItem = {
  productId: number;
  name: string;
  price: string;
  image?: string;
  color?: string;
  size?: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (productId: number, color?: string, size?: string) => void;
  updateQuantity: (productId: number, color: string | undefined, size: string | undefined, quantity: number) => void;
  clearCart: () => void;
  // The free gift compression, only set while the holiday deal is active and a qualifying item is in the bag
  gift: GiftSelection | null;
  giftItem: (CartItem & { compareAtPrice: string }) | null;
  setGift: (gift: GiftSelection) => void;
  removeGift: () => void;
  itemCount: number;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = 'hwp-cart';
const GIFT_KEY = 'hwp-cart-gift';

function sameLine(a: CartItem, productId: number, color?: string, size?: string) {
  return a.productId === productId && a.color === color && a.size === size;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const saleActive = useSaleActive();
  const dealActive = useDealActive();
  const [giftChoice, setGiftChoice] = useState<GiftSelection | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setItems(JSON.parse(raw));
      }
      const rawGift = localStorage.getItem(GIFT_KEY);
      if (rawGift) {
        setGiftChoice(JSON.parse(rawGift));
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (giftChoice) localStorage.setItem(GIFT_KEY, JSON.stringify(giftChoice));
    else localStorage.removeItem(GIFT_KEY);
  }, [giftChoice, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(i => sameLine(i, item.productId, item.color, item.size));
      if (existing) {
        return prev.map(i =>
          sameLine(i, item.productId, item.color, item.size) ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }, []);

  const removeItem = useCallback((productId: number, color?: string, size?: string) => {
    setItems(prev => prev.filter(i => !sameLine(i, productId, color, size)));
  }, []);

  const updateQuantity = useCallback(
    (productId: number, color: string | undefined, size: string | undefined, quantity: number) => {
      setItems(prev => {
        if (quantity <= 0) return prev.filter(i => !sameLine(i, productId, color, size));
        return prev.map(i => (sameLine(i, productId, color, size) ? { ...i, quantity } : i));
      });
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setGiftChoice(null);
  }, []);
  const setGift = useCallback((g: GiftSelection) => setGiftChoice(g), []);
  const removeGift = useCallback(() => setGiftChoice(null), []);

  // Price at read time so saved bags always show current prices, including when a sale ends
  const pricedItems = items.map(i => {
    const product = getProduct(i.productId);
    return product ? { ...i, price: getPricing(product, saleActive).price } : i;
  });
  // The free gift only counts while the deal is on and a qualifying item is in the bag (one gift per order)
  const hasEligible = items.some(i => isDealEligible(i.productId));
  const gift = dealActive && hasEligible && giftChoice && isValidGift(giftChoice) ? giftChoice : null;
  const giftProduct = gift ? getProduct(gift.productId) : undefined;
  const giftItem =
    gift && giftProduct
      ? {
          productId: gift.productId,
          name: giftProduct.name,
          price: '$0',
          compareAtPrice: giftProduct.price,
          image: giftProduct.colors?.find(c => c.name === gift.color)?.images?.[0] ?? giftProduct.image ?? undefined,
          color: gift.color,
          size: gift.size,
          quantity: 1,
        }
      : null;
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0) + (giftItem ? 1 : 0);
  const subtotal = pricedItems.reduce((sum, i) => sum + parseFloat(i.price.replace('$', '')) * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items: pricedItems, isOpen, openCart, closeCart, addItem, removeItem, updateQuantity, clearCart, gift, giftItem, setGift, removeGift, itemCount, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
