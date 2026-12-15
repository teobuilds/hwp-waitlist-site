'use client';

import Image from 'next/image';
import Link from 'next/link';
import { notFound, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import Navbar from '@/components/Navbar';
import FavoriteButton from '@/components/FavoriteButton';
import Price from '@/components/Price';
import { getProduct, products, type ProductColor, type ProductSpec, type ProductReview } from '@/lib/products';
import { useCart } from '@/lib/cart-context';
import { useFavorites } from '@/lib/favorites-context';
import { getPricing } from '@/lib/sale';
import { useSaleActive } from '@/lib/sale-context';
import { useDealActive } from '@/lib/deal-context';
import { hasDealFreeShipping, isDealEligible } from '@/lib/deal';
import GiftPicker, { type GiftPick } from '@/components/GiftPicker';

function ProductDetails({ about, details }: { about?: string; details?: ProductSpec[] }) {
  if (!about && (!details || details.length === 0)) return null;
  return (
    <div className="border-t pt-3" style={{ borderColor: '#F0F0F0' }}>
      {about && (
        <p className="text-[13px] md:text-[14px] leading-relaxed mb-3" style={{ color: '#999999', fontWeight: 500 }}>
          {about}
        </p>
      )}
      {details && details.length > 0 && (
        <dl className="grid grid-cols-1 gap-1.5">
          {details.map(d => (
            <div key={d.label} className="flex items-center justify-between text-[13px] md:text-[14px] py-1 border-b" style={{ borderColor: '#F5F5F5' }}>
              <dt style={{ color: '#171717', fontWeight: 600 }}>{d.label}</dt>
              <dd style={{ color: '#999999', fontWeight: 500 }}>{d.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function ShippingReturns() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t pt-3" style={{ borderColor: '#F0F0F0' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-[14px] md:text-[15px]"
        style={{ color: '#171717', fontWeight: 600 }}
      >
        Shipping &amp; Returns
        <span style={{ color: '#AF94E0' }}>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="mt-2 text-[13px] md:text-[14px] leading-relaxed" style={{ color: '#999999', fontWeight: 500 }}>
          <p>Orders are processed and shipped after purchase. You&apos;ll receive a confirmation email with tracking once your order ships.</p>
          <p className="mt-2">Have an issue with your order? Reach out and we&apos;ll make it right.</p>
        </div>
      )}
    </div>
  );
}

const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

function StarRow({ rating, size = 18 }: { rating: number; size?: number }) {
  return (
    <div className="flex" style={{ gap: 1 }}>
      {[0, 1, 2, 3, 4].map(i => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', width: size, height: size }}>
            <svg width={size} height={size} viewBox="0 0 24 24" fill="#E5E5E5">
              <path d={STAR_PATH} />
            </svg>
            {fill > 0 && (
              <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="#FBBF24"
                style={{ position: 'absolute', top: 0, left: 0, clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }}
              >
                <path d={STAR_PATH} />
              </svg>
            )}
          </span>
        );
      })}
    </div>
  );
}

function ReviewsSection({ reviews }: { reviews?: ProductReview[] }) {
  const [open, setOpen] = useState(false);
  const hasReviews = !!reviews && reviews.length > 0;
  const average = hasReviews ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <div className="mt-16 pt-8 border-t" style={{ borderColor: '#F0F0F0' }}>
      <h2 className="text-[20px] md:text-[24px] mb-3" style={{ color: '#AF94E0', fontWeight: 700, letterSpacing: '-0.03em' }}>
        Reviews
      </h2>
      {hasReviews ? (
        <>
          <div className="flex items-center gap-2 mb-4">
            <StarRow rating={average} />
            <span className="text-[13px] md:text-[14px]" style={{ color: '#999999', fontWeight: 500 }}>
              {average.toFixed(1)} out of 5 ({reviews.length} review{reviews.length === 1 ? '' : 's'})
            </span>
          </div>
          <button
            onClick={() => setOpen(o => !o)}
            className="flex items-center justify-between w-full text-[14px] md:text-[15px] pb-2 border-b"
            style={{ borderColor: '#F0F0F0', color: '#171717', fontWeight: 600 }}
          >
            {open ? 'Hide Reviews' : `See Reviews (${reviews.length})`}
            <span style={{ color: '#AF94E0' }}>{open ? '−' : '+'}</span>
          </button>
          {open && (
            <div className="flex flex-col gap-4 mt-4">
              {reviews.map((review, i) => (
                <div key={i} className="border-b pb-4" style={{ borderColor: '#F0F0F0' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <StarRow rating={review.rating} size={14} />
                    <span className="text-[13px] md:text-[14px]" style={{ color: '#171717', fontWeight: 600 }}>{review.name}</span>
                  </div>
                  <p className="text-[13px] md:text-[14px] leading-relaxed" style={{ color: '#999999', fontWeight: 500 }}>{review.text}</p>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-2">
            <StarRow rating={0} />
            <span className="text-[13px] md:text-[14px]" style={{ color: '#999999', fontWeight: 500 }}>No reviews yet</span>
          </div>
          <p className="text-[13px] md:text-[14px]" style={{ color: '#999999', fontWeight: 500 }}>
            Be the first to try this piece — reviews will show up here.
          </p>
        </>
      )}
    </div>
  );
}

function RelatedProducts({ currentId }: { currentId: number }) {
  const saleActive = useSaleActive();
  const related = products.filter(p => p.id !== currentId).slice(0, 4);
  if (related.length === 0) return null;

  return (
    <div className="mt-16 pt-8 border-t" style={{ borderColor: '#F0F0F0' }}>
      <h2 className="text-[20px] md:text-[24px] mb-4" style={{ color: '#AF94E0', fontWeight: 700, letterSpacing: '-0.03em' }}>
        You Might Also Like
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {related.map(product => {
          const image = product.colors?.[0]?.images?.[0] ?? product.image;
          return (
            <Link
              key={product.id}
              href={`/shop/${product.id}?preview=hwp2025`}
              className="flex flex-col rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="bg-gray-100 aspect-square relative">
                {image ? (
                  <Image src={image} alt={product.name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[11px] text-center px-2" style={{ color: '#999999', fontWeight: 500 }}>
                      Photo coming soon
                    </span>
                  </div>
                )}
              </div>
              <div className="p-2.5 md:p-3">
                <p className="text-[12px] md:text-[14px] leading-tight" style={{ color: '#AF94E0', fontWeight: 700 }}>{product.name}</p>
                <Price {...getPricing(product, saleActive)} className="text-[12px] md:text-[13px] mt-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function ProductDetailContent({ productId }: { productId: number }) {
  const searchParams = useSearchParams();
  const saleActive = useSaleActive();

  const product = getProduct(productId);
  const preferredColor = searchParams.get('color');
  const preferredSize = searchParams.get('size');
  const preferredQty = Number(searchParams.get('qty'));

  const [selectedColor, setSelectedColor] = useState<ProductColor | undefined>(
    () => product?.colors?.find(c => c.name === preferredColor) ?? product?.colors?.[0]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(() => {
    if (preferredSize && product?.sizes.includes(preferredSize)) return preferredSize;
    return product?.sizes[0];
  });
  const [quantity, setQuantity] = useState(() => (preferredQty > 0 ? preferredQty : 1));
  const [justAdded, setJustAdded] = useState(false);
  const { addItem, openCart, gift, setGift } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const dealActive = useDealActive();
  const [giftPick, setGiftPick] = useState<GiftPick>({});


  if (!product) {
    notFound();
  }

  const images = product.colors ? selectedColor?.images ?? [] : product.image ? [product.image] : [];
  const isColorOutOfStock = selectedColor?.inStock === false;
  const isSelectedSizeOutOfStock = !!selectedSize && !!selectedColor?.outOfStockSizes?.includes(selectedSize);
  const isOutOfStock = isColorOutOfStock || isSelectedSizeOutOfStock;
  const isComingSoon = product.comingSoon === true;
  const favorited = isFavorite(product.id, selectedColor?.name, selectedSize);
  const isDealItem = dealActive && isDealEligible(product.id);
  const needsGiftPick = isDealItem && !gift;
  const giftReady = !needsGiftPick || (!!giftPick.productId && !!giftPick.size);

  function selectColor(color: ProductColor) {
    setSelectedColor(color);
    setActiveIndex(0);
  }

  function prevImage() {
    setActiveIndex(i => (i === 0 ? images.length - 1 : i - 1));
  }

  function nextImage() {
    setActiveIndex(i => (i === images.length - 1 ? 0 : i + 1));
  }

  function handleAddToBag() {
    if (!product || isOutOfStock || !giftReady) return;
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: images[0],
        color: selectedColor?.name,
        size: selectedSize,
      },
      quantity
    );
    if (needsGiftPick && giftPick.productId && giftPick.size) {
      setGift({ productId: giftPick.productId, color: 'Black', size: giftPick.size });
    }
    openCart();
    setJustAdded(true);
    setQuantity(1);
    setTimeout(() => setJustAdded(false), 2000);
  }

  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="pt-24 pb-16 md:pt-28 md:pb-24 px-6 md:px-4 max-w-6xl mx-auto">
        <Link
          href="/shop?preview=hwp2025"
          className="inline-block mb-6 text-[14px] md:text-[15px]"
          style={{ color: '#999999', fontWeight: 600 }}
        >
          ← Back to Shop
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-8 md:gap-12 items-start">
          <div className="flex gap-3">
            {images.length > 1 && (
              <div className="hidden sm:flex flex-col gap-2 w-16 md:w-20 shrink-0">
                {images.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => setActiveIndex(i)}
                    className="relative aspect-square rounded-lg overflow-hidden"
                    style={{ boxShadow: activeIndex === i ? '0 0 0 2px #AF94E0' : '0 0 0 1px #E5E5E5' }}
                  >
                    <Image src={img} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 flex flex-col gap-1.5 min-w-0">
              <div className="group relative aspect-[4/5] bg-gray-100 rounded-2xl overflow-hidden">
                {images.length > 0 ? (
                  <>
                    <Image
                      src={images[activeIndex]}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-300 ease-out md:group-hover:scale-110"
                      style={{ objectPosition: product.imagePosition }}
                    />
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          aria-label="Previous photo"
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white flex items-center justify-center text-[18px]"
                          style={{ color: '#AF94E0', boxShadow: '0 1px 6px rgba(0,0,0,0.15)' }}
                        >
                          ‹
                        </button>
                        <button
                          onClick={nextImage}
                          aria-label="Next photo"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white flex items-center justify-center text-[18px]"
                          style={{ color: '#AF94E0', boxShadow: '0 1px 6px rgba(0,0,0,0.15)' }}
                        >
                          ›
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[14px] md:text-[16px]" style={{ color: '#999999', fontWeight: 500 }}>Product photo coming soon</span>
                  </div>
                )}
              </div>
              {product.showsThirdPartyApparel && (
                <p className="text-[10px] leading-snug" style={{ color: '#999999', fontWeight: 500 }}>
                  Third-party logos shown are on sample apparel only &mdash; your HWP item ships with HWP branding only and will not include any third-party logos.
                </p>
              )}
            </div>
          </div>

          <div className={`flex flex-col gap-4 md:sticky ${saleActive ? 'md:top-36' : 'md:top-28'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                {(isComingSoon || product.badge) && (
                  <p className="text-[13px] md:text-[15px] mb-1" style={{ color: '#EA580C', fontWeight: 700, letterSpacing: '-0.01em' }}>
                    {isComingSoon ? 'Coming Soon' : product.badge}
                  </p>
                )}
                <h1 className="text-[26px] md:text-[34px]" style={{ color: '#AF94E0', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.1 }}>{product.name}</h1>
                <p className="text-[15px] md:text-[18px] mt-1" style={{ color: '#999999', fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.2 }}>{product.description}</p>
              </div>
              <FavoriteButton
                productId={product.id}
                color={selectedColor?.name}
                variantSize={selectedSize}
                quantity={quantity}
                image={images[0]}
                className="shrink-0"
              />
            </div>
            <Price {...getPricing(product, saleActive)} className="text-[22px] md:text-[26px]" style={{ letterSpacing: '-0.02em' }} />

            {product.colors && (
              <div>
                <p className="text-[14px] md:text-[15px] mb-2" style={{ color: '#171717', fontWeight: 600 }}>
                  Color: <span style={{ color: '#999999', fontWeight: 500 }}>{selectedColor?.name}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <div key={color.name} className="relative w-9 h-9">
                      <button
                        onClick={() => selectColor(color)}
                        aria-label={color.name}
                        title={color.inStock === false ? `${color.name} (Sold Out)` : color.name}
                        className="w-9 h-9 rounded-full transition-shadow"
                        style={{
                          backgroundColor: color.swatch,
                          boxShadow: selectedColor?.name === color.name ? '0 0 0 2px white, 0 0 0 4px #AF94E0' : '0 0 0 1px #E5E5E5',
                        }}
                      />
                      {color.inStock === false && (
                        <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
                          <div
                            className="absolute top-1/2 left-1/2"
                            style={{
                              width: '150%',
                              height: 2,
                              backgroundColor: '#EA580C',
                              transform: 'translate(-50%, -50%) rotate(45deg)',
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-[14px] md:text-[15px] mb-2" style={{ color: '#171717', fontWeight: 600 }}>Select Size</p>
              <div className="grid grid-cols-3 gap-2">
                {product.sizes.map(size => {
                  const sizeUnavailable = isColorOutOfStock || !!selectedColor?.outOfStockSizes?.includes(size);
                  return (
                    <button
                      key={size}
                      onClick={() => !sizeUnavailable && setSelectedSize(size)}
                      disabled={sizeUnavailable}
                      className="relative rounded-lg border py-3 text-[14px] md:text-[15px] transition-colors"
                      style={{
                        borderColor: sizeUnavailable ? '#E5E5E5' : selectedSize === size ? '#AF94E0' : '#E5E5E5',
                        color: sizeUnavailable ? '#CCCCCC' : selectedSize === size ? '#AF94E0' : '#171717',
                        fontWeight: 600,
                        backgroundColor: sizeUnavailable ? '#FAFAFA' : undefined,
                        cursor: sizeUnavailable ? 'not-allowed' : 'pointer',
                        textDecoration: sizeUnavailable ? 'line-through' : undefined,
                      }}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[14px] md:text-[15px] mb-2" style={{ color: '#171717', fontWeight: 600 }}>Quantity</p>
              <div className="flex items-center gap-3 rounded-lg border px-3 py-2 w-fit" style={{ borderColor: '#E5E5E5' }}>
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-7 h-7 flex items-center justify-center text-[18px]"
                  style={{ color: '#AF94E0' }}
                >
                  −
                </button>
                <span className="text-[15px] w-5 text-center" style={{ color: '#171717', fontWeight: 700 }}>{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  aria-label="Increase quantity"
                  className="w-7 h-7 flex items-center justify-center text-[18px]"
                  style={{ color: '#AF94E0' }}
                >
                  +
                </button>
              </div>
            </div>

            {dealActive && hasDealFreeShipping([product.id]) && (
              <p className="text-[13px] md:text-[14px]" style={{ color: '#16A34A', fontWeight: 700 }}>🚚 Free shipping on this item</p>
            )}
            {isDealItem && !isComingSoon && (
              gift ? (
                <p className="text-[13px] md:text-[14px] rounded-xl px-3 py-2.5" style={{ backgroundColor: '#FAF7FF', color: '#171717', fontWeight: 600 }}>
                  🎁 Your free compression is already in your bag (one free gift per order).
                </p>
              ) : (
                <GiftPicker pick={giftPick} onChange={setGiftPick} />
              )
            )}

            {isComingSoon ? (
              <button
                className="btn-pill mt-2 px-6 py-3.5 text-[15px] md:text-[16px] w-full"
                onClick={() =>
                  toggleFavorite({ productId: product.id, color: selectedColor?.name, size: selectedSize, quantity, image: images[0] })
                }
                style={favorited ? { backgroundColor: '#AF94E0', borderColor: '#AF94E0', color: 'white' } : undefined}
              >
                {favorited ? 'Added to Favorites' : 'Add to Favorites'}
              </button>
            ) : (
              <button
                className="btn-pill mt-2 px-6 py-3.5 text-[15px] md:text-[16px] w-full"
                onClick={handleAddToBag}
                disabled={isOutOfStock || !giftReady}
                style={
                  isOutOfStock || !giftReady
                    ? { backgroundColor: '#E5E5E5', borderColor: '#E5E5E5', color: '#999999', cursor: 'not-allowed', pointerEvents: 'none' }
                    : undefined
                }
              >
                {isOutOfStock ? 'Out of Stock' : !giftReady ? 'Choose your free compression' : 'Add to Bag'}
              </button>
            )}
            {justAdded && (
              <p className="text-[13px] md:text-[14px] text-center" style={{ color: '#AF94E0', fontWeight: 600 }}>
                Added to your bag!
              </p>
            )}

            <ProductDetails about={product.about} details={product.details} />
            <ShippingReturns />
          </div>
        </div>

        <ReviewsSection reviews={product.reviews} />
        <RelatedProducts currentId={product.id} />
      </section>
    </main>
  );
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const productId = Number(params.id);

  return (
    <Suspense>
      <ProductDetailContent productId={productId} />
    </Suspense>
  );
}
