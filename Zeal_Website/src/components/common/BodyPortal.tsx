import React from 'react';
import { createPortal } from 'react-dom';

interface BodyPortalProps {
  children: React.ReactNode;
}

/**
 * Renders overlays/modals directly into document.body so viewport centering
 * (`position: fixed`) is never trapped by ancestor CSS transforms or animations.
 */
export const BodyPortal: React.FC<BodyPortalProps> = ({ children }) => {
  if (typeof document === 'undefined') {
    return <>{children}</>;
  }
  return createPortal(children, document.body);
};
