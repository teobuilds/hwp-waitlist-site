import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getProduct } from '@/lib/products';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/lib/shipping';
import { getPricing, isSaleActive, SALE_END } from '@/lib/sale';
import { DEAL_END, hasDealFreeShipping, isDealActive, isDealEligible, isValidGift, type GiftSelection } from '@/lib/deal';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

type CheckoutItem = {
  productId: number;
  size?: string;
  color?: string;
  quantity: number;
};

export async function POST(req: NextRequest) {
  const { items, gift } = (await req.json()) as { items: CheckoutItem[]; gift?: GiftSelection };

  if (!items || items.length === 0) {
    return NextResponse.json({ error: 'No items provided' }, { status: 400 });
  }

  const origin = req.headers.get('origin') ?? '';

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  let subtotal = 0;
  const now = Date.now();
  const saleActive = isSaleActive(now);
  for (const item of items) {
    const product = getProduct(item.productId);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const unitAmount = Math.round(parseFloat(getPricing(product, saleActive).price.replace('$', '')) * 100);
    subtotal += unitAmount * item.quantity;
    const variant = [item.color, item.size].filter(Boolean).join(' / ');
    const selectedColorImage = product.colors?.find(c => c.name === item.color)?.images?.[0];
    const imagePath = selectedColorImage ?? product.image;
    const images = imagePath ? [`${origin}${imagePath}`] : [];

    line_items.push({
      price_data: {
        currency: 'usd',
        unit_amount: unitAmount,
        tax_behavior: 'exclusive' as const,
        product_data: {
          name: variant ? `${product.name} (${variant})` : product.name,
          images,
        },
      },
      quantity: item.quantity,
    });
  }

  // Free gift: one black compression per order, only while the deal is on and a qualifying item is bought.
  // Priced at $0 here on the server. It never counts toward the free shipping total below.
  let giftApplied = false;
  if (gift) {
    const giftProduct = getProduct(gift.productId);
    if (!isDealActive(now) || !items.some(i => isDealEligible(i.productId)) || !giftProduct || !isValidGift(gift)) {
      return NextResponse.json({ error: 'Free gift is not available' }, { status: 400 });
    }
    const giftImage = giftProduct.colors?.find(c => c.name === gift.color)?.images?.[0] ?? giftProduct.image;
    line_items.push({
      price_data: {
        currency: 'usd',
        unit_amount: 0,
        tax_behavior: 'exclusive' as const,
        product_data: {
          name: `FREE GIFT: ${giftProduct.name} (${gift.color} / ${gift.size})`,
          images: giftImage ? [`${origin}${giftImage}`] : [],
        },
      },
      quantity: 1,
    });
    giftApplied = true;
  }

  // The Baggy Sweatpants ship free while the deal is on. The gift never counts toward the $60 threshold.
  const dealFreeShipping = isDealActive(now) && hasDealFreeShipping(items.map(i => i.productId));
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD * 100 || dealFreeShipping;

  // Close sale-priced checkouts when the sale ends (Stripe requires at least 30 minutes, at most 24 hours)
  const endsWithinADay = saleActive && SALE_END - now < 24 * 60 * 60 * 1000;
  const dealEndsWithinADay = (giftApplied || dealFreeShipping) && DEAL_END - now < 24 * 60 * 60 * 1000;
  const closeAt = Math.min(endsWithinADay ? SALE_END : Infinity, dealEndsWithinADay ? DEAL_END : Infinity);
  const expiresAt = Number.isFinite(closeAt) ? Math.ceil(Math.max(closeAt, now + 31 * 60 * 1000) / 1000) : undefined;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items,
    expires_at: expiresAt,
    allow_promotion_codes: true,
    automatic_tax: { enabled: true },
    shipping_address_collection: {
      allowed_countries: ['US'],
    },
    shipping_options: [
      {
        shipping_rate_data: {
          type: 'fixed_amount',
          fixed_amount: {
            amount: qualifiesForFreeShipping ? 0 : Math.round(SHIPPING_FEE * 100),
            currency: 'usd',
          },
          display_name: qualifiesForFreeShipping ? 'Free shipping' : 'Standard shipping',
          tax_behavior: 'exclusive',
        },
      },
    ],
    success_url: `${origin}/order-confirmed?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/shop?preview=hwp2025&checkout=canceled`,
  });

  return NextResponse.json({ url: session.url });
}
