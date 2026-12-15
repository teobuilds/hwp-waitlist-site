// Christmas theme (snow, lights, Santa hat). Turns itself off at 11:59 PM Eastern on December 25, 2026.
// To keep it past then, set CHRISTMAS_END to Infinity. To remove it for good, delete the
// ChristmasProvider / ChristmasOverlay lines in components/Providers.tsx and the hat in components/Navbar.tsx.
export const CHRISTMAS_END = Date.parse('2026-12-25T23:59:00-05:00');

export function isChristmasActive(now: number = Date.now()) {
  return now < CHRISTMAS_END;
}
