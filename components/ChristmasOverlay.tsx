'use client';

import { useEffect, useRef, useState } from 'react';
import { useChristmasActive } from '@/lib/christmas-context';

const COLORS = ['#EF4444', '#22C55E', '#FBBF24', '#FFFFFF', '#60A5FA'];

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number };

function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;

    const make = (randomY: boolean): Flake => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: 1.2 + Math.random() * 2.6,
      speed: 0.4 + Math.random() * 1.1,
      drift: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 768 ? 55 : 120;
      flakes = Array.from({ length: count }, () => make(true));
    };

    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,1)';
      ctx.strokeStyle = 'rgba(150,175,215,0.9)';
      ctx.lineWidth = 1;
      ctx.shadowColor = 'rgba(110,140,190,0.7)';
      ctx.shadowBlur = 4;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speed;
        f.x += Math.sin(t / 1200 + f.phase) * f.drift;
        if (f.y > h + 10) flakes[i] = make(false);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 z-[55] pointer-events-none" />;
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
  const gap = small ? 26 : 34; // distance between bulbs
  const amp = small ? 6 : 9; // how far each swag droops
  const per = 6; // bulbs per swag
  const r = small ? 3.2 : 4.2;
  const inset = small ? 14 : 22;

  // Builds a swagging string along one edge. Returns wire points and bulb positions.
  function edge(length: number, place: (along: number, sag: number) => [number, number]) {
    const n = Math.max(2, Math.floor(length / gap));
    const wire: string[] = [];
    const bulbs: { x: number; y: number; color: string; i: number }[] = [];
    const steps = n * 4;
    for (let s = 0; s <= steps; s++) {
      const along = (s / steps) * length;
      const t = ((s / 4) % per) / per;
      const [x, y] = place(along, amp * Math.sin(Math.PI * t));
      wire.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    for (let i = 0; i <= n; i++) {
      const along = (i / n) * length;
      const t = (i % per) / per;
      const [x, y] = place(along, amp * Math.sin(Math.PI * t));
      bulbs.push({ x, y, color: COLORS[i % COLORS.length], i });
    }
    return { wire: wire.join(' '), bulbs };
  }

  const top = edge(w, (a, s) => [a, 2 + s]);
  const bottom = edge(w, (a, s) => [a, h - inset - 2 + s]);
  const left = edge(h, (a, s) => [2 + s, a]);
  const right = edge(h, (a, s) => [w - 2 - s, a]);

  // Bulbs hang away from the wire: down for top/bottom, inward for the sides.
  const strings = [
    { ...top, dx: 0, dy: 1, key: 't' },
    { ...bottom, dx: 0, dy: 1, key: 'b' },
    { ...left, dx: 1, dy: 0, key: 'l' },
    { ...right, dx: -1, dy: 0, key: 'r' },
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
          <polyline points={str.wire} fill="none" stroke="#14532D" strokeWidth="1.6" strokeLinejoin="round" />
          {str.bulbs.map(b => {
            const cx = b.x + str.dx * (r + 2);
            const cy = b.y + str.dy * (r + 2);
            return (
              <g key={b.i}>
                <line x1={b.x} y1={b.y} x2={cx} y2={cy} stroke="#14532D" strokeWidth="1.6" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={b.color}
                  className="xmas-bulb"
                  style={{ animationDelay: `${(b.i % 5) * 0.35}s`, color: b.color }}
                />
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
      <Snow />
    </>
  );
}
