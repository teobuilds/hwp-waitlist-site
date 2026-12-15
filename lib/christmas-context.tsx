'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { isChristmasActive } from './christmas';

const ChristmasContext = createContext(false);

export function ChristmasProvider({ serverNow, children }: { serverNow: number; children: ReactNode }) {
  const [active, setActive] = useState(() => isChristmasActive(serverNow));

  useEffect(() => {
    // Follow the server's clock so a wrong device clock can't keep the theme on
    const offset = serverNow - Date.now();
    const check = () => setActive(isChristmasActive(Date.now() + offset));
    check();
    const timer = setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [serverNow]);

  return <ChristmasContext.Provider value={active}>{children}</ChristmasContext.Provider>;
}

export function useChristmasActive() {
  return useContext(ChristmasContext);
}
