'use client';

import { useChristmasActive } from '@/lib/christmas-context';


// Static snowflakes scattered around the edges of the screen. They sit at z-index -10, behind all page content
// (so the page <main> must not have its own opaque background).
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
    <div aria-hidden="true" className="hidden md:block fixed inset-0 -z-10 pointer-events-none overflow-hidden">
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

export default function ChristmasOverlay() {
  const active = useChristmasActive();
  if (!active) return null;
  return (
    <>
      <Snowflakes />
    </>
  );
}
