import type { Product } from './products';

// Black Friday sale. Ends by itself at 12:00 AM Eastern on December 10, 2026,
// after which the regular prices in products.ts apply again.
export const SALE_END = Date.parse('2026-12-10T00:00:00-05:00');
export const SALE_LABEL = 'Black Friday Sale';
export const SALE_ENDS_TEXT = 'Ends Dec 9';

// Sale price by product id. Products not listed keep their regular price.
const SALE_PRICES: Record<number, string> = {
  11: '$20', // HWP Ball Sleeveless Compression
  13: '$20', // HWP Sleeveless Compression
  12: '$20', // HWP Classic Sleeveless Compression
  8: '$25', // Breast Cancer Awareness tank
  14: '$35', // HWP 3/4 Pants
  2: '$45', // HWP Hoodie
};

export function isSaleActive(now: number = Date.now()) {
  return now < SALE_END;
}

export function getPricing(product: Product, saleActive: boolean) {
  const salePrice = saleActive ? SALE_PRICES[product.id] : undefined;
  if (!salePrice) return { price: product.price, compareAtPrice: product.compareAtPrice };
  return { price: salePrice, compareAtPrice: product.compareAtPrice ?? product.price };
}
