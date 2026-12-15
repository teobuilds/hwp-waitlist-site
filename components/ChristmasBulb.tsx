// Shared Christmas-light bulb: socket plus a glossy oval bulb, drawn hanging straight down
// from the origin (0,0). Rotate the wrapping <g> to point it any direction.
export const BULB_COLORS = ['#E8453C', '#F5E22E', '#3FAE49', '#2E7CD6'];
export const WIRE_COLOR = '#262626';

export type BulbSize = { bw: number; bl: number; sh: number };

export default function Bulb({
  color,
  size,
  delay,
}: {
  color: string;
  size: BulbSize;
  delay: number;
}) {
  const { bw, bl, sh } = size;
  return (
    <g>
      <rect x={-bw * 0.32} y={-0.5} width={bw * 0.64} height={sh + 0.5} rx={0.8} fill="#1F1F1F" />
      <ellipse
        cx={0}
        cy={sh + bl / 2 - 0.5}
        rx={bw / 2}
        ry={bl / 2}
        fill={color}
        className="xmas-bulb"
        style={{ animationDelay: `${delay}s`, color }}
      />
      <ellipse
        cx={-bw * 0.17}
        cy={sh + bl * 0.3}
        rx={bw * 0.12}
        ry={bl * 0.17}
        fill="#FFFFFF"
        opacity={0.75}
        transform={`rotate(12 ${-bw * 0.17} ${sh + bl * 0.3})`}
      />
    </g>
  );
}
