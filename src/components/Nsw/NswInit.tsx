import { useEffect, type ReactNode } from 'react';
import { initSite } from 'nsw-design-system';

interface NswInitProps {
  children: ReactNode;
}

/**
 * Initialises NSW Design System JavaScript for interactive components
 * (accordion, tabs, dialog, navigation, etc.).
 */
const NswInit = ({ children }: NswInitProps) => {
  useEffect(() => {
    initSite();
  }, []);

  return children;
};

export default NswInit;
