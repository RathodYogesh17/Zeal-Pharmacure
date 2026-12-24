import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Printer,
  X,
  Sparkles,
  Palette,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import type { IProduct } from '../../types';
import {
  VisualAidDocument,
  type IVisualAidConfig,
  type VisualAidTheme,
  VISUAL_AID_THEMES,
} from './index';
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
  const [config, setConfig] = useState<IVisualAidConfig>({
    theme: 'purple',
    showMrp: true,
    showRatings: true,
    showAngleGallery: true,
    showSafetyMatrix: true,
    showDosageTimeline: true,
    targetAudience: 'HCP',
    pageLayout: 'auto',
  });

  const [zoomScale, setZoomScale] = useState<number>(0.85);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('zp-va-printing-modal');
    return () => {
      document.body.classList.remove('zp-va-printing-modal');
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentTheme = VISUAL_AID_THEMES[config.theme];

  return createPortal(
    <div
      className="zp-va-modal-root"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 1. TOP TOOLBAR (Hidden during print) */}
      <div
        className="no-print"
        style={{
          background: '#0F172A',
          borderBottom: '1px solid #334155',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          color: '#FFFFFF',
        }}
      >
        {/* Left: Product Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              background: currentTheme.primary,
              color: '#FFFFFF',
              border: `1px solid ${currentTheme.primaryBorder}`,
              fontSize: '11px',
              fontWeight: 900,
              padding: '3px 10px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              textTransform: 'uppercase',
            }}
          >
            <Sparkles size={11} />
            <span>MNC A4 Visual Aid</span>
          </span>

          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 900, margin: 0, color: '#F8FAFC', lineHeight: 1.2 }}>
              {product.name}
            </h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>
              {product.genericName || product.composition}
            </span>
          </div>
        </div>

        {/* Center: Theme Selector & Zoom */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Theme Palette */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#1E293B', padding: '3px 8px', borderRadius: '8px', border: '1px solid #334155' }}>
            <Palette size={12} style={{ color: '#94A3B8', marginRight: '4px' }} />
            {(['purple', 'navy', 'teal', 'emerald'] as VisualAidTheme[]).map((thm) => (
              <button
                key={thm}
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, theme: thm }))}
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: VISUAL_AID_THEMES[thm].primary,
                  border: config.theme === thm ? '2px solid #FFFFFF' : '1px solid transparent',
                  cursor: 'pointer',
                  transform: config.theme === thm ? 'scale(1.15)' : 'scale(1)',
                  transition: 'transform 0.15s ease',
                }}
                title={`${thm.toUpperCase()} Theme`}
              />
            ))}
          </div>

          {/* Zoom Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', background: '#1E293B', padding: '2px 6px', borderRadius: '8px', border: '1px solid #334155' }}>
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Math.max(0.5, prev - 0.1))}
              style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              title="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#E2E8F0', minWidth: '38px', textAlign: 'center' }}>
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Math.min(1.3, prev + 0.1))}
              style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              title="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(0.85)}
              style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              title="Reset Zoom"
            >
              <Maximize2 size={12} />
            </button>
          </div>
        </div>

        {/* Right: Print / Save PDF & Close */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Browser Print / Save as PDF */}
          <button
            type="button"
            onClick={handlePrint}
            style={{
              background: `linear-gradient(135deg, ${currentTheme.primary} 0%, ${currentTheme.accent} 100%)`,
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 18px',
              fontSize: '12.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: `0 4px 12px ${currentTheme.primary}50`,
              transition: 'all 0.15s ease',
            }}
            title="Print or Save as PDF via Browser"
          >
            <Printer size={14} />
            <span>Save as PDF / Print</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#334155',
              color: '#F8FAFC',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 10px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease',
            }}
            title="Close Preview"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* 2. MAIN PREVIEW CANVAS (A4 Multi-Page Render with Live Scale) */}
      <div
        className="zp-va-preview-viewport"
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '28px 20px 60px',
        }}
      >
        <div
          className="zp-va-zoom-stage"
          style={{
            transform: `scale(${zoomScale})`,
          }}
        >
          <VisualAidDocument
            product={product}
            config={config}
            categoryName={categoryName}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};
