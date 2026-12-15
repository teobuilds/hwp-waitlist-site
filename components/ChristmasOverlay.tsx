'use client';

import { useEffect, useState } from 'react';
import { useChristmasActive } from '@/lib/christmas-context';
import Bulb, { BULB_COLORS, WIRE_COLOR } from './ChristmasBulb';


// Static snowflakes scattered around the edges of the screen, sitting in the background.
const FLAKES: { x: number; y: number; size: number; opacity: number; delay: number; color: string }[] = [
  { x: 2, y: 9, size: 30, opacity: 0.8, delay: 0, color: '#9DB9E5' },
  { x: 7, y: 24, size: 18, opacity: 0.6, delay: 1.2, color: '#C4B1EC' },
  { x: 3, y: 41, size: 38, opacity: 0.75, delay: 0.6, color: '#9DB9E5' },
  { x: 8, y: 58, size: 22, opacity: 0.6, delay: 2, color: '#C4B1EC' },
  { x: 2, y: 73, size: 32, opacity: 0.8, delay: 0.3, color: '#9DB9E5' },
  { x: 6, y: 88, size: 20, opacity: 0.6, delay: 1.6, color: '#C4B1EC' },
  { x: 95, y: 7, size: 24, opacity: 0.6, delay: 0.9, color: '#C4B1EC' },
  { x: 91, y: 22, size: 36, opacity: 0.8, delay: 0.2, color: '#9DB9E5' },
  { x: 96, y: 37, size: 20, opacity: 0.6, delay: 1.8, color: '#C4B1EC' },
  { x: 92, y: 53, size: 30, opacity: 0.75, delay: 0.7, color: '#9DB9E5' },
  { x: 97, y: 68, size: 38, opacity: 0.8, delay: 1.4, color: '#9DB9E5' },
  { x: 90, y: 84, size: 22, opacity: 0.6, delay: 0.5, color: '#C4B1EC' },
  { x: 20, y: 3, size: 18, opacity: 0.6, delay: 1, color: '#C4B1EC' },
  { x: 42, y: 4, size: 26, opacity: 0.7, delay: 2.2, color: '#9DB9E5' },
  { x: 66, y: 3, size: 20, opacity: 0.6, delay: 0.4, color: '#C4B1EC' },
  { x: 82, y: 5, size: 28, opacity: 0.7, delay: 1.5, color: '#9DB9E5' },
  { x: 16, y: 93, size: 28, opacity: 0.7, delay: 0.8, color: '#9DB9E5' },
  { x: 36, y: 94, size: 18, opacity: 0.6, delay: 1.9, color: '#C4B1EC' },
  { x: 58, y: 92, size: 30, opacity: 0.75, delay: 0.1, color: '#9DB9E5' },
  { x: 78, y: 94, size: 22, opacity: 0.6, delay: 1.3, color: '#C4B1EC' },
];

const FLAKE_PATH =
  'M12 1v22M3.5 6l17 12M3.5 18l17-12M12 5l-2.5-2.5M12 5l2.5-2.5M12 19l-2.5 2.5M12 19l2.5 2.5M5.5 8.2L2.5 9M5.5 8.2l-1-3M18.5 15.8l3-.8M18.5 15.8l1 3M18.5 8.2l3 .8M18.5 8.2l1-3M5.5 15.8l-3-.8M5.5 15.8l-1 3';

function Snowflakes() {
  return (
    <div aria-hidden="true" className="hidden md:block fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {FLAKES.map((f, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={f.size}
          height={f.size}
          className="xmas-flake absolute"
          style={{
            left: `${f.x}%`,
            top: `${f.y}%`,
            opacity: f.opacity,
            color: f.color,
            animationDelay: `-${f.delay * 3}s`,
          }}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={FLAKE_PATH} />
        </svg>
      ))}
    </div>
  );
}

function Lights() {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  if (!size) return null;
  const { w, h } = size;
  const small = w < 768;
  const gap = small ? 34 : 46; // distance between bulbs
  const amp = small ? 6 : 9; // how far each swag droops
  const per = 5; // bulbs per swag
  const bulb = small ? { bw: 8, bl: 12, sh: 4 } : { bw: 11, bl: 17, sh: 5 };
  const inset = small ? 22 : 30; // keeps the bottom string inside the screen

  // Builds a swagging string along one edge. Returns wire points and bulb positions.
  function edge(length: number, place: (along: number, sag: number) => [number, number]) {
    const n = Math.max(2, Math.floor(length / gap));
    const wire: string[] = [];
    const bulbs: { x: number; y: number; i: number }[] = [];
    const steps = n * 6;
    for (let s = 0; s <= steps; s++) {
      const along = (s / steps) * length;
      const t = ((s / 6) % per) / per;
      const [x, y] = place(along, amp * Math.sin(Math.PI * t));
      wire.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    for (let i = 0; i <= n; i++) {
      const along = (i / n) * length;
      const t = (i % per) / per;
      const [x, y] = place(along, amp * Math.sin(Math.PI * t));
      bulbs.push({ x, y, i });
    }
    return { wire: wire.join(' '), bulbs };
  }

  const top = edge(w, (a, s) => [a, 2 + s]);
  const bottom = edge(w, (a, s) => [a, h - inset + s]);
  const left = edge(h, (a, s) => [2 + s, a]);
  const right = edge(h, (a, s) => [w - 2 - s, a]);

  // Bulbs hang down from the top and bottom strings, and point inward from the sides.
  // On phones only the top and bottom strings show, so the sides stay clear for the cards.
  const strings = [
    { ...top, rot: 0, key: 't' },
    { ...bottom, rot: 0, key: 'b' },
    ...(small
      ? []
      : [
          { ...left, rot: -90, key: 'l' },
          { ...right, rot: 90, key: 'r' },
        ]),
  ];

  return (
    <svg
      aria-hidden="true"
      className="fixed inset-0 z-[55] pointer-events-none xmas-lights"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
    >
      {strings.map(str => (
        <g key={str.key}>
          <polyline points={str.wire} fill="none" stroke={WIRE_COLOR} strokeWidth="2" strokeLinejoin="round" />
          {str.bulbs.map(b => {
            const tilt = ((b.i * 37) % 21) - 10;
            return (
              <g key={b.i} transform={`translate(${b.x} ${b.y}) rotate(${str.rot + tilt})`}>
                <Bulb color={BULB_COLORS[b.i % BULB_COLORS.length]} size={bulb} delay={(b.i % 5) * 0.35} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

export default function ChristmasOverlay() {
  const active = useChristmasActive();
  if (!active) return null;
  return (
    <>
      <Lights />
      <Snowflakes />
    </>
  );
}
