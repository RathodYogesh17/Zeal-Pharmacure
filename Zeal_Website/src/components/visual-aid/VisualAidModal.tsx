import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { IProduct } from '../../types';
import { VisualAidStudioViewer } from './VisualAidStudioViewer';
import './VisualAidStyles.css';

interface VisualAidModalProps {
  product: IProduct;
  categoryName?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const VisualAidModal: React.FC<VisualAidModalProps> = ({
  product,
  categoryName = 'Therapeutic Formulation',
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('zp-va-printing-modal');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.classList.remove('zp-va-printing-modal');
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="zp-va-modal-root"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(15, 23, 42, 0.9)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <VisualAidStudioViewer
        product={product}
        categoryName={categoryName}
        defaultDesktopScale={0.85}
        onClose={onClose}
      />
    </div>,
    document.body
  );
};
