import Link from 'next/link';
import { SALE_ENDS_TEXT, SALE_LABEL } from '@/lib/sale';

export default function SaleBanner() {
  return (
    <>
      <Link
        href="/shop"
        className="fixed top-0 left-0 right-0 z-[45] h-9 flex items-center justify-center gap-2 px-3 bg-black text-[12px] md:text-[14px] uppercase whitespace-nowrap"
        style={{ fontWeight: 800, letterSpacing: '0.06em' }}
      >
        <span style={{ color: 'white' }}>{SALE_LABEL}</span>
        <span aria-hidden="true" style={{ color: '#666666' }}>•</span>
        <span style={{ color: '#AF94E0' }}>{SALE_ENDS_TEXT}</span>
      </Link>
      {/* Pushes page content down by the banner's height */}
      <div className="h-9" aria-hidden="true" />
    </>
  );
}
