// Small Santa hat that sits on the corner of the logo during the Christmas theme.
export default function SantaHat() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 56"
      className="absolute pointer-events-none w-[26px] md:w-[34px]"
      style={{ top: '-14%', left: '-14%', transform: 'rotate(-18deg)', filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.25))' }}
    >
      <path d="M8 40 C10 18 26 4 46 6 C40 12 42 22 54 30 C56 34 56 38 54 42 Z" fill="#DC2626" />
      <path d="M8 40 C14 30 24 22 36 18 C30 26 30 34 34 42 Z" fill="#B91C1C" opacity="0.55" />
      <rect x="3" y="36" width="54" height="13" rx="6.5" fill="#FFFFFF" />
      <circle cx="49" cy="8" r="7" fill="#FFFFFF" />
    </svg>
  );
}
