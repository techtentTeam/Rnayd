import { useCallback, useState } from 'react';

const HOME_BLOGS_OPEN_KEY = 'noor_home_blogs_open';

export function useHomeBlogsAccordion() {
  const [isBlogsOpen, setIsBlogsOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(HOME_BLOGS_OPEN_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleBlogsAccordion = useCallback(() => {
    setIsBlogsOpen((prev) => {
      const next = !prev;
      try {
        window.sessionStorage.setItem(HOME_BLOGS_OPEN_KEY, String(next));
      } catch {
        // Ignore restricted session storage
      }
      return next;
    });
  }, []);

  return { isBlogsOpen, toggleBlogsAccordion };
}
