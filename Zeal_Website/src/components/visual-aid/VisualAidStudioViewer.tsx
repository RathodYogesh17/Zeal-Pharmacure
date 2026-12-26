import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Printer,
  X,
  ArrowLeft,
  Sparkles,
  Palette,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import type { IProduct } from '../../types';
import { VisualAidDocument } from './VisualAidDocument';
import { VISUAL_AID_THEMES, type IVisualAidConfig, type VisualAidTheme } from './types';

const A4_WIDTH_PX = 794;

const computeAutoFitScale = (viewportWidth: number, desktopDefault: number): number => {
  if (viewportWidth > 860) return desktopDefault;
  const availableWidth = Math.max(240, viewportWidth - 20);
  const raw = Math.floor((availableWidth / A4_WIDTH_PX) * 100) / 100;
  return Math.max(0.32, Math.min(0.88, raw));
};

export interface VisualAidStudioViewerProps {
  product: IProduct;
  categoryName?: string;
  defaultDesktopScale?: number;
  backToProductPath?: string;
  onClose?: () => void;
  onPrint?: () => void;
}

/**
 * Shared mobile-adaptive A4 Visual Aid toolbar & scaled canvas used by both
 * VisualAidModal and ProductVisualAidPage (zero duplicated viewer/toolbar logic).
 */
export const VisualAidStudioViewer: React.FC<VisualAidStudioViewerProps> = ({
  product,
  categoryName = 'Therapeutic Formulation',
  defaultDesktopScale = 0.85,
  backToProductPath,
  onClose,
  onPrint,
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

  const [zoomScale, setZoomScale] = useState<number>(() =>
    typeof window !== 'undefined'
      ? computeAutoFitScale(window.innerWidth, defaultDesktopScale)
      : defaultDesktopScale
  );
  const userAdjustedZoomRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageHeight, setStageHeight] = useState<number>(1122);

  useEffect(() => {
    const handleResize = () => {
      if (!userAdjustedZoomRef.current) {
        setZoomScale(computeAutoFitScale(window.innerWidth, defaultDesktopScale));
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [defaultDesktopScale]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const nextH = el.scrollHeight || el.offsetHeight;
      if (nextH > 0) setStageHeight(nextH);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [product._id, config]);

  const handlePrintClick = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  const handleResetZoom = () => {
    userAdjustedZoomRef.current = false;
    setZoomScale(
      typeof window !== 'undefined'
        ? computeAutoFitScale(window.innerWidth, defaultDesktopScale)
        : defaultDesktopScale
    );
  };

  const currentTheme = VISUAL_AID_THEMES[config.theme];

  return (
    <>
      {/* 1. COMPACT RESPONSIVE TOP TOOLBAR (Hidden during print) */}
      <div className="no-print zp-va-toolbar">
        {/* Top / Left Row: Back/Badge + Product Name + Mobile Close */}
        <div className="zp-va-toolbar-info">
          {backToProductPath && (
            <Link to={backToProductPath} className="zp-va-back-btn">
              <ArrowLeft size={13} />
              <span className="zp-va-back-text">Product Page</span>
            </Link>
          )}

          <span
            className="zp-va-toolbar-badge"
            style={{
              background: currentTheme.primary,
              borderColor: currentTheme.primaryBorder,
            }}
          >
            <Sparkles size={10} />
            <span>A4 Visual Aid</span>
          </span>

          <div className="zp-va-toolbar-titles">
            <h3 className="zp-va-toolbar-name">{product.name}</h3>
            <span className="zp-va-toolbar-sub">
              {product.genericName || product.composition}
            </span>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="zp-va-close-btn zp-va-close-mobile"
              aria-label="Close Preview"
              title="Close Preview"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Bottom / Right Row: Themes + Zoom + Print + Desktop Close */}
        <div className="zp-va-toolbar-controls">
          {/* Theme Palette */}
          <div className="zp-va-palette-box" role="group" aria-label="Color Theme">
            <Palette size={12} className="zp-va-palette-icon" />
            {(['purple', 'navy', 'teal', 'emerald'] as VisualAidTheme[]).map((thm) => (
              <button
                key={thm}
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, theme: thm }))}
                className={`zp-va-theme-dot ${config.theme === thm ? 'is-selected' : ''}`}
                style={{ background: VISUAL_AID_THEMES[thm].primary }}
                aria-label={`${thm.toUpperCase()} Theme`}
                title={`${thm.toUpperCase()} Theme`}
              />
            ))}
          </div>

          {/* Zoom Controls */}
          <div className="zp-va-zoom-box">
            <button
              type="button"
              onClick={() => {
                userAdjustedZoomRef.current = true;
                setZoomScale((prev) => Math.max(0.3, Math.round((prev - 0.1) * 100) / 100));
              }}
              className="zp-va-zoom-btn"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            <span className="zp-va-zoom-val">{Math.round(zoomScale * 100)}%</span>
            <button
              type="button"
              onClick={() => {
                userAdjustedZoomRef.current = true;
                setZoomScale((prev) => Math.min(1.3, Math.round((prev + 0.1) * 100) / 100));
              }}
              className="zp-va-zoom-btn"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              className="zp-va-zoom-btn"
              title="Fit to Screen"
              aria-label="Fit to Screen"
            >
              <Maximize2 size={12} />
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrintClick}
            className="zp-va-print-btn"
            style={{
              background: `linear-gradient(135deg, ${currentTheme.primary} 0%, ${currentTheme.accent} 100%)`,
              boxShadow: `0 4px 12px ${currentTheme.primary}50`,
            }}
            title="Print or Save as PDF via Browser"
          >
            <Printer size={14} />
            <span>Save PDF</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="zp-va-close-btn zp-va-close-desktop"
              aria-label="Close Preview"
              title="Close Preview"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* 2. SCALED RESPONSIVE PREVIEW VIEWPORT */}
      <div className="zp-va-preview-viewport">
        <div
          className="zp-va-scale-box"
          style={{
            width: `${Math.round(A4_WIDTH_PX * zoomScale)}px`,
            height: `${Math.round(stageHeight * zoomScale)}px`,
          }}
        >
          <div
            ref={stageRef}
            className="zp-va-zoom-stage"
            style={{
              width: `${A4_WIDTH_PX}px`,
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
      </div>
    </>
  );
};
