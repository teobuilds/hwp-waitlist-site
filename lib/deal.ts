import { getProduct } from './products';

// Holiday deal: buy a Baggy Sweatpants, 3/4 Pants or Hoodie and get one free black short-sleeve compression.
// Ends by itself at 11:59 PM Eastern on December 25, 2026. One free gift per order.
export const DEAL_END = Date.parse('2026-12-25T23:59:00-05:00');
export const DEAL_ENDS_TEXT = 'Ends Dec 25';

// Products that earn the free gift: Baggy Sweatpants, 3/4 Pants, Hoodie.
export const DEAL_ELIGIBLE_IDS = [16, 14, 2];

// The free compression styles a customer can choose from (black, short sleeve).
export const DEAL_GIFT_OPTIONS = [
  { productId: 4, color: 'Black' }, // HWP Classic Compression Shirt
  { productId: 5, color: 'Black' }, // HWP Ball Compression Shirt
];

// During the deal these also ship free, whatever the order total (Baggy Sweatpants, Hoodie).
// The Hoodie is $60, so it already clears the $60 free-shipping line; listing it keeps the labels consistent.
export const DEAL_FREE_SHIPPING_IDS = [16, 2];

export function hasDealFreeShipping(productIds: number[]) {
  return productIds.some(id => DEAL_FREE_SHIPPING_IDS.includes(id));
}

export type GiftSelection = { productId: number; color: string; size: string };

export function isDealActive(now: number = Date.now()) {
  return now < DEAL_END;
}

export function isDealEligible(productId: number) {
  return DEAL_ELIGIBLE_IDS.includes(productId);
}

// Sizes still in stock for a gift style.
export function giftSizes(productId: number, color: string): string[] {
  const product = getProduct(productId);
  const colorInfo = product?.colors?.find(c => c.name === color);
  if (!product || !colorInfo || colorInfo.inStock === false) return [];
  return product.sizes.filter(s => !colorInfo.outOfStockSizes?.includes(s));
}

export function isValidGift(g: GiftSelection) {
  return (
    DEAL_GIFT_OPTIONS.some(o => o.productId === g.productId && o.color === g.color) &&
    giftSizes(g.productId, g.color).includes(g.size)
  );
}
