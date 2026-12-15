'use client';

import Image from 'next/image';
import { DEAL_ENDS_TEXT, DEAL_GIFT_OPTIONS, giftSizes } from '@/lib/deal';
import { getProduct } from '@/lib/products';

export type GiftPick = { productId?: number; size?: string };

// "Choose your free compression" box shown on the sweatpants, 3/4 Pants and hoodie pages.
export default function GiftPicker({ pick, onChange }: { pick: GiftPick; onChange: (pick: GiftPick) => void }) {
  const selectedOption = DEAL_GIFT_OPTIONS.find(o => o.productId === pick.productId);
  const sizes = selectedOption ? getProduct(selectedOption.productId)?.sizes ?? [] : [];
  const available = selectedOption ? giftSizes(selectedOption.productId, selectedOption.color) : [];

  return (
    <div className="rounded-xl p-3" style={{ border: '1.5px dashed #AF94E0', backgroundColor: '#FAF7FF' }}>
      <p className="text-[14px] md:text-[15px]" style={{ color: '#171717', fontWeight: 700 }}>
        🎁 Free gift: choose your compression
      </p>
      <p className="text-[12px] md:text-[13px] mt-0.5 mb-3" style={{ color: '#999999', fontWeight: 500 }}>
        A black compression shirt on us with this item. One free gift per order. {DEAL_ENDS_TEXT}.
      </p>

      <div className="grid grid-cols-2 gap-2">
        {DEAL_GIFT_OPTIONS.map(option => {
          const p = getProduct(option.productId);
          if (!p) return null;
          const image = p.colors?.find(c => c.name === option.color)?.images?.[0];
          const selected = pick.productId === option.productId;
          return (
            <button
              key={option.productId}
              type="button"
              onClick={() => {
                const stillOk = pick.size && giftSizes(option.productId, option.color).includes(pick.size);
                onChange({ productId: option.productId, size: stillOk ? pick.size : undefined });
              }}
              aria-pressed={selected}
              className="rounded-lg bg-white overflow-hidden text-left"
              style={{ boxShadow: selected ? '0 0 0 2px #AF94E0' : '0 0 0 1px #E5E5E5' }}
            >
              <div className="relative aspect-square bg-gray-100">
                {image && <Image src={image} alt={p.name} fill className="object-cover" sizes="200px" />}
              </div>
              <p className="px-2 py-1.5 text-[12px] md:text-[13px] leading-tight" style={{ color: selected ? '#AF94E0' : '#171717', fontWeight: 600 }}>
                {p.name}
              </p>
            </button>
          );
        })}
      </div>

      {selectedOption && (
        <div className="mt-3">
          <p className="text-[13px] mb-1.5" style={{ color: '#171717', fontWeight: 600 }}>
            Gift size: <span style={{ color: '#999999', fontWeight: 500 }}>{pick.size ?? 'Select a size'}</span>
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {sizes.map(size => {
              const ok = available.includes(size);
              const selected = pick.size === size;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!ok}
                  onClick={() => onChange({ ...pick, size })}
                  className="rounded-lg border py-2 text-[13px] bg-white"
                  style={{
                    borderColor: !ok ? '#E5E5E5' : selected ? '#AF94E0' : '#E5E5E5',
                    color: !ok ? '#CCCCCC' : selected ? '#AF94E0' : '#171717',
                    fontWeight: 600,
                    textDecoration: !ok ? 'line-through' : undefined,
                    cursor: !ok ? 'not-allowed' : 'pointer',
                  }}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
