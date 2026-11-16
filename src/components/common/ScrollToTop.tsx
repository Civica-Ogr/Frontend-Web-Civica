import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Remonte automatiquement la page tout en haut lors de chaque navigation entre pages.
 */
export const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, search, hash]);

  return null;
};
