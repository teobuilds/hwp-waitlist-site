'use client';

import { useEffect, useRef, useState } from 'react';
import { useChristmasActive } from '@/lib/christmas-context';
import Bulb, { BULB_COLORS, WIRE_COLOR } from './ChristmasBulb';

type Pt = { x: number; y: number; nx: number; ny: number };

// Point on a rounded rectangle's edge at distance s along it (clockwise from the top-left corner),
// with the outward-facing normal there.
function pointAt(s: number, w: number, h: number, r: number): Pt {
  const straightX = w - 2 * r;
  const straightY = h - 2 * r;
  const arc = (Math.PI * r) / 2;
  const segs = [straightX, arc, straightY, arc, straightX, arc, straightY, arc];
  let rest = s;
  let i = 0;
  while (i < 7 && rest > segs[i]) {
    rest -= segs[i];
    i++;
  }
  switch (i) {
    case 0: return { x: r + rest, y: 0, nx: 0, ny: -1 };
    case 2: return { x: w, y: r + rest, nx: 1, ny: 0 };
    case 4: return { x: w - r - rest, y: h, nx: 0, ny: 1 };
    case 6: return { x: 0, y: h - r - rest, nx: -1, ny: 0 };
    default: {
      const centers = [null, [w - r, r, -90], null, [w - r, h - r, 0], null, [r, h - r, 90], null, [r, r, 180]] as const;
      const [cx, cy, start] = centers[i] as readonly [number, number, number];
      const a = ((start + (rest / arc) * 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
    }
  }
}

// A string of lights that wraps around the OUTSIDE of its parent card, never over it.
// The parent must be position: relative and must not clip overflow.
export default function ChristmasCardLights({
  radius: radiusPx = 16,
  radiusFrac,
  seed = 0,
}: {
  radius?: number;
  radiusFrac?: number; // corner radius as a fraction of the width, for shapes that scale (like the phone)
  seed?: number;
}) {
  const active = useChristmasActive();
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; small: boolean } | null>(null);

  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight, small: window.innerWidth < 768 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  if (!active) return null;

  let content = null;
  if (box && box.w > 0) {
    const { w, h, small } = box;
    const radius = radiusFrac ? w * radiusFrac : radiusPx;
    const size = small ? { bw: 5.6, bl: 8.6, sh: 2.6 } : { bw: 7, bl: 11, sh: 3 };
    const gap = small ? 28 : 36;
    const off = 2; // wire sits just outside the card edge
    const perimeter = 2 * (w - 2 * radius) + 2 * (h - 2 * radius) + 2 * Math.PI * radius;
    const n = Math.max(6, Math.round(perimeter / gap));

    const wire: string[] = [];
    const steps = Math.round(perimeter / 3);
    for (let k = 0; k <= steps; k++) {
      const p = pointAt((k / steps) * perimeter, w, h, radius);
      wire.push(`${(p.x + p.nx * off).toFixed(1)},${(p.y + p.ny * off).toFixed(1)}`);
    }

    content = (
      <>
        <polyline points={wire.join(' ')} fill="none" stroke={WIRE_COLOR} strokeWidth={1.6} strokeLinejoin="round" />
        {Array.from({ length: n }, (_, i) => {
          const p = pointAt(((i + 0.5) / n) * perimeter, w, h, radius);
          const tilt = ((i * 37 + seed * 11) % 21) - 10;
          const angle = (Math.atan2(p.ny, p.nx) * 180) / Math.PI - 90 + tilt;
          return (
            <g key={i} transform={`translate(${p.x + p.nx * off} ${p.y + p.ny * off}) rotate(${angle})`}>
              <Bulb color={BULB_COLORS[(i + seed) % BULB_COLORS.length]} size={size} delay={(i % 5) * 0.35} />
            </g>
          );
        })}
      </>
    );
  }

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
      style={{ overflow: 'visible' }}
    >
      {content}
    </svg>
  );
}
