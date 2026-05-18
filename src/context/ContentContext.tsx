'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getContent } from '@/lib/db';

const ContentContext = createContext<Record<string, string>>({});

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<Record<string, string>>({});

  useEffect(() => {
    getContent().then(data => {
      if (data) setContent(data);
    });
  }, []);

  return (
    <ContentContext.Provider value={content}>
      {children}
    </ContentContext.Provider>
  );
}

export function useAppContent() {
  return useContext(ContentContext);
}
