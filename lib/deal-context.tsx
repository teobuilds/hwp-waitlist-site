'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { isDealActive } from './deal';

const DealContext = createContext(false);

export function DealProvider({ serverNow, children }: { serverNow: number; children: ReactNode }) {
  const [active, setActive] = useState(() => isDealActive(serverNow));

  useEffect(() => {
    // Follow the server's clock so a wrong device clock can't keep the deal on
    const offset = serverNow - Date.now();
    const check = () => setActive(isDealActive(Date.now() + offset));
    check();
    const timer = setInterval(check, 1000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [serverNow]);

  return <DealContext.Provider value={active}>{children}</DealContext.Provider>;
}

export function useDealActive() {
  return useContext(DealContext);
}
