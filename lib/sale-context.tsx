'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { isSaleActive } from './sale';

const SaleContext = createContext(false);

export function SaleProvider({ serverNow, children }: { serverNow: number; children: ReactNode }) {
  const [active, setActive] = useState(() => isSaleActive(serverNow));

  useEffect(() => {
    // Follow the server's clock, so a wrong device clock can't change the prices shown
    const offset = serverNow - Date.now();
    const check = () => setActive(isSaleActive(Date.now() + offset));
    check();
    // Ends the sale on pages that are still open when the deadline passes
    const timer = setInterval(check, 1000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [serverNow]);

  return <SaleContext.Provider value={active}>{children}</SaleContext.Provider>;
}

export function useSaleActive() {
  return useContext(SaleContext);
}
