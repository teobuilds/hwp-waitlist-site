'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FavoriteButton from '@/components/FavoriteButton';
import RotationBanner from '@/components/RotationBanner';
import { products, type Product, type ProductColor } from '@/lib/products';
import { useFavorites } from '@/lib/favorites-context';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/shipping';
import Price from '@/components/Price';
import { getPricing } from '@/lib/sale';
import { useSaleActive } from '@/lib/sale-context';
import { useChristmasActive } from '@/lib/christmas-context';
import { useDealActive } from '@/lib/deal-context';
import { DEAL_ENDS_TEXT, hasDealFreeShipping, isDealEligible } from '@/lib/deal';
import ChristmasCardLights from '@/components/ChristmasCardLights';

function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const saleActive = useSaleActive();
  const dealActive = useDealActive();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const images = product.colors ? selectedColor?.images ?? [] : product.image ? [product.image] : [];
  const isOutOfStock = selectedColor?.inStock === false;
  const isComingSoon = product.comingSoon === true;
  const favorited = isFavorite(product.id, selectedColor?.name, product.sizes[0]);
  const productHref = `/shop/${product.id}?preview=hwp2025${selectedColor ? `&color=${encodeURIComponent(selectedColor.name)}` : ''}`;

  function selectColor(color: ProductColor) {
    setSelectedColor(color);
    setActiveIndex(0);
  }

  function goToProduct() {
    router.push(productHref);
  }

  function prevImage(e: React.MouseEvent) {
    e.stopPropagation();
    setActiveIndex(i => (i === 0 ? images.length - 1 : i - 1));
  }

  function nextImage(e: React.MouseEvent) {
    e.stopPropagation();
    setActiveIndex(i => (i === images.length - 1 ? 0 : i + 1));
  }

  return (
    <div className="relative">
    <ChristmasCardLights seed={product.id} />
    <div className="flex flex-col h-full rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <div
        onClick={goToProduct}
        className="bg-gray-100 aspect-square md:aspect-[4/5] flex items-center justify-center relative cursor-pointer"
      >
        <FavoriteButton
          productId={product.id}
          color={selectedColor?.name}
          variantSize={product.sizes[0]}
          image={images[0]}
          uiSize="sm"
          className="absolute top-1.5 right-1.5 md:top-2 md:right-2 z-10"
        />
        {images.length > 0 ? (
          <>
            <Image src={images[activeIndex]} alt={product.name} fill className="object-cover" style={{ objectPosition: product.imagePosition }} />
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  aria-label="Previous photo"
                  className="absolute left-1.5 md:left-2 top-1/2 -translate-y-1/2 w-6 h-6 md:w-9 md:h-9 rounded-full bg-white flex items-center justify-center text-[12px] md:text-[16px]"
                  style={{ color: '#AF94E0', boxShadow: '0 1px 6px rgba(0,0,0,0.15)' }}
                >
                  ‹
                </button>
                <button
                  onClick={nextImage}
                  aria-label="Next photo"
                  className="absolute right-1.5 md:right-2 top-1/2 -translate-y-1/2 w-6 h-6 md:w-9 md:h-9 rounded-full bg-white flex items-center justify-center text-[12px] md:text-[16px]"
                  style={{ color: '#AF94E0', boxShadow: '0 1px 6px rgba(0,0,0,0.15)' }}
                >
                  ›
                </button>
              </>
            )}
          </>
        ) : (
          <span className="text-[11px] md:text-[16px] text-center px-2" style={{ color: '#999999', fontWeight: 500 }}>Product photo coming soon</span>
        )}
      </div>
      <div className="p-2.5 md:p-4 flex flex-col gap-1 md:gap-1.5">
        {(isComingSoon || isOutOfStock || product.badge) && (
          <p className="text-[10px] md:text-[14px]" style={{ color: '#EA580C', fontWeight: 700, letterSpacing: '-0.01em' }}>
            {isComingSoon ? 'Coming Soon' : isOutOfStock ? 'Sold Out' : product.badge}
          </p>
        )}
        <h2 className="text-[13px] md:text-[18px] leading-tight" style={{ color: '#AF94E0', fontWeight: 700, letterSpacing: '-0.03em' }}>{product.name}</h2>
        {product.cardBlurb && (
          <p className="text-[10px] md:text-[14px]" style={{ color: '#999999', fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.2 }}>{product.cardBlurb}</p>
        )}
        <Price {...getPricing(product, saleActive)} className="text-[12px] md:text-[16px]" style={{ letterSpacing: '-0.02em' }} />
        {dealActive && isDealEligible(product.id) && (
          <p className="text-[10px] md:text-[13px]" style={{ color: '#16A34A', fontWeight: 700 }}>🎁 + Free compression{hasDealFreeShipping([product.id]) ? ' + free shipping' : ''}</p>
        )}

        {product.colors && (
          <div className="flex flex-wrap gap-2.5 md:gap-1.5 mt-1 items-center">
            {product.colors.map(color => (
              <div key={color.name} className="relative w-5 h-5 md:w-5 md:h-5">
                <button
                  onClick={() => selectColor(color)}
                  aria-label={color.name}
                  title={color.inStock === false ? `${color.name} (Sold Out)` : color.name}
                  className="w-5 h-5 md:w-5 md:h-5 rounded-full transition-shadow"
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
        )}

        {isComingSoon ? (
          <button
            onClick={() =>
              toggleFavorite({ productId: product.id, color: selectedColor?.name, size: product.sizes[0], quantity: 1, image: images[0] })
            }
            className="btn-pill mt-1.5 md:mt-2 px-3 py-1.5 md:px-4 md:py-2 text-[10px] md:text-[13px] text-center"
            style={favorited ? { backgroundColor: '#AF94E0', borderColor: '#AF94E0', color: 'white' } : undefined}
          >
            {favorited ? 'Added to Favorites' : 'Add to Favorites'}
          </button>
        ) : (
          <Link
            href={productHref}
            className="btn-pill mt-1.5 md:mt-2 px-3 py-1.5 md:px-4 md:py-2 text-[10px] md:text-[13px] text-center"
            style={isOutOfStock ? { backgroundColor: '#E5E5E5', borderColor: '#E5E5E5', color: '#999999' } : undefined}
          >
            {isOutOfStock ? 'Out of Stock' : 'Buy Now'}
          </Link>
        )}
      </div>
    </div>
    </div>
  );
}

function ShopContent() {
  const christmas = useChristmasActive();
  const dealActive = useDealActive();


  return (
    <main className="min-h-screen">
      <Navbar />
      <section className={`pt-20 pb-10 md:pt-24 md:pb-8 ${christmas ? 'px-5' : 'px-3'} md:px-6 max-w-3xl mx-auto`}>
        <h1 className="text-center mb-1 text-[20px] md:text-[32px]" style={{ color: '#AF94E0', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1 }}>Shop</h1>
        <p className="text-center mb-1 text-[11px] md:text-[16px]" style={{ color: '#999999', fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.2 }}>Hoop with Prezence, on and off the court.</p>
        <p className="text-center mb-4 md:mb-6 text-[10px] md:text-[14px]" style={{ color: '#EA580C', fontWeight: 700, letterSpacing: '-0.01em' }}>Free shipping on orders ${FREE_SHIPPING_THRESHOLD}+</p>
        {dealActive && (
          <p className="text-center -mt-3 mb-4 md:-mt-5 md:mb-6 text-[10px] md:text-[14px]" style={{ color: '#16A34A', fontWeight: 700, letterSpacing: '-0.01em' }}>
            🎁 Free compression with any Sweatpants, 3/4 Pants or Hoodie · Free shipping on the Sweatpants + Hoodie · {DEAL_ENDS_TEXT}
          </p>
        )}

        <div className={`grid grid-cols-2 ${christmas ? 'gap-7 md:gap-10' : 'gap-2.5 md:gap-4'}`}>
          <div className="relative col-span-2">
            <ChristmasCardLights seed={99} />
            <RotationBanner />
          </div>
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense>
      <ShopContent />
    </Suspense>
  );
}
