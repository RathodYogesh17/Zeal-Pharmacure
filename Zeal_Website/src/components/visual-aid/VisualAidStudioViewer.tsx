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
  Send,
  CheckCircle2,
} from 'lucide-react';
import type { IProduct } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { enquiryService } from '../../api/enquiryService';
import { validateB2BCustomerFields } from '../../utils/pharmaUtils';
import { buildDirect1ClickWhatsAppMessage } from '../../utils/whatsappMessageBuilder';
import { trackConversionEvent } from '../../utils/analytics';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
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

  const { user } = useAuth();
  const { settings } = useSiteSettings();
  const [leadPhone, setLeadPhone] = useState(() => user?.phone || '');
  const [leadCity, setLeadCity] = useState('');
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadError, setLeadError] = useState('');
  const [leadSuccess, setLeadSuccess] = useState('');
  const submittingLeadRef = useRef(false);

  useEffect(() => {
    if (user?.phone) setLeadPhone((prev) => prev || user.phone || '');
  }, [user]);

  const handleVisualAidRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingLeadRef.current) return;

    const { errors, sanitized } = validateB2BCustomerFields(
      {
        fullName: user?.name || 'Visual Aid Trade Partner',
        phone: leadPhone,
        email: user?.email || 'visualaid@zealpharmacure.com',
        city: leadCity || 'Surat',
        state: 'Gujarat',
      },
      user
    );

    if (errors.phone) {
      setLeadError(errors.phone);
      return;
    }

    submittingLeadRef.current = true;
    setLeadLoading(true);
    setLeadError('');
    setLeadSuccess('');

    try {
      const cityLabel = leadCity.trim() || 'India';
      await enquiryService.submitProductEnquiry({
        enquiryType: 'SINGLE_PRODUCT',
        productId: product._id,
        name: sanitized.effectiveName,
        phone: sanitized.cleanPhone,
        ...(user?.email ? { email: user.email } : {}),
        city: cityLabel,
        state: 'Gujarat',
        message: `PTR/PTS rate & stockist enquiry from Visual Aid Studio for ${product.name} (${cityLabel})`,
        source: 'PRODUCT_PAGE',
        isConfirmed: true,
      });
      try {
        sessionStorage.setItem('zp_enquiry_submitted', '1');
      } catch {
        // ignore storage restrictions
      }
      trackConversionEvent('visual_aid_lead_submit', { label: product.slug || product.name, city: cityLabel });
      setLeadSuccess(`Confirmed! PTR/PTS rate sheet for ${product.name} will be shared on +91 ${sanitized.cleanPhone}.`);
    } catch (err: unknown) {
      const eObj = err as { response?: { data?: { message?: string } }; message?: string };
      setLeadError(eObj?.response?.data?.message || eObj?.message || 'Unable to submit right now.');
    } finally {
      setLeadLoading(false);
      submittingLeadRef.current = false;
    }
  };

  const handleVisualAidWhatsApp = () => {
    const waText = buildDirect1ClickWhatsAppMessage({
      productName: product.name,
      genericName: product.genericName || product.composition,
      dosageForm: product.dosageForm,
      packaging: product.packaging,
      mrp: product.mrp,
      quantity: '100 Packs (Visual Aid Enquiry)',
      productUrl: `https://zealpharmacure.com/products/${product.slug || product._id}`,
      authUser: user ? { name: user.name, phone: user.phone, email: user.email } : undefined,
    });
    const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
    trackConversionEvent('visual_aid_whatsapp', { label: product.slug || product.name });
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(waText)}`, '_blank');
  };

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

      {/* 3. SLEEK TRADE LEAD CAPTURE BAR (.no-print keeps Save PDF pure A4) */}
      <div className="zp-va-lead-bar no-print">
        <div className="zp-va-lead-info">
          <span className="zp-va-lead-tag" style={{ background: currentTheme.primary }}>
            PTR / PTS Rate
          </span>
          <div className="zp-va-lead-copy">
            <strong>Need trade pricing or stockist supply for {product.name}?</strong>
            <span>Get wholesale scheme &amp; dispatch margin directly on WhatsApp or call.</span>
          </div>
        </div>

        {leadSuccess ? (
          <div className="zp-va-lead-feedback is-success">
            <CheckCircle2 size={15} />
            <span>{leadSuccess}</span>
          </div>
        ) : (
          <form onSubmit={handleVisualAidRateSubmit} className="zp-va-lead-form">
            <input
              type="tel"
              value={leadPhone}
              onChange={(e) => {
                setLeadPhone(e.target.value);
                if (leadError) setLeadError('');
              }}
              placeholder="Mobile / WhatsApp *"
              aria-label="Mobile number for PTR PTS rate"
              className="zp-va-lead-input"
              required
            />
            <input
              type="text"
              value={leadCity}
              onChange={(e) => {
                setLeadCity(e.target.value);
                if (leadError) setLeadError('');
              }}
              placeholder="City / District"
              aria-label="City or District"
              className="zp-va-lead-input zp-va-lead-input-city"
            />
            <button
              type="submit"
              disabled={leadLoading}
              className="zp-va-lead-submit"
              style={{
                background: `linear-gradient(135deg, ${currentTheme.primary} 0%, ${currentTheme.accent} 100%)`,
              }}
            >
              <Send size={13} />
              <span>{leadLoading ? 'Sending...' : 'Get Rate'}</span>
            </button>
            <button
              type="button"
              onClick={handleVisualAidWhatsApp}
              className="zp-va-lead-wa"
              title="Get rate on WhatsApp immediately"
            >
              <WhatsAppIcon size={15} />
              <span>WhatsApp</span>
            </button>
          </form>
        )}
        {leadError && <div className="zp-va-lead-feedback is-error">{leadError}</div>}
      </div>
    </>
  );
};
