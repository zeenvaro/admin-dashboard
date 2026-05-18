'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getSettings } from '@/lib/db';

const SettingsContext = createContext<Record<string, string>>({});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    getSettings().then(data => {
      if (data) setSettings(data);
    });
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useAppSettings() {
  return useContext(SettingsContext);
}
