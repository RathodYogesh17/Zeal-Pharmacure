import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Pill,
  Send,
  Info,
  PhoneCall,
  MapPin,
  X,
  ChevronRight,
  Download,
  WifiOff,
  Share,
  PlusSquare,
  MessageCircle,
} from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { BodyPortal, WhatsAppIcon } from '../common';
import { VERIFIED_CORPORATE_ADDRESS } from '../../utils/pharmaUtils';
import {
  useNetworkStatus,
  usePwaInstall,
} from '../../utils/pwaInstall';

/**
 * Native app-style bottom tab navigation + 1-Tap Quick Contact Action Sheet + iOS Install Guide
 * rendered across mobile and tablet screens (<= 768px via common.css).
 */
export const MobileAppBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { settings, openFranchiseModal } = useSiteSettings();
  const isOnline = useNetworkStatus();
  const {
    canPromptNative,
    canShowIosGuide,
    canInstallOrGuide,
    promptInstall,
  } = usePwaInstall();

  const [isContactSheetOpen, setIsContactSheetOpen] = useState(false);
  const [isIosGuideOpen, setIsIosGuideOpen] = useState(false);
  const [isInstallTextExpanded, setIsInstallTextExpanded] = useState(true);

  useEffect(() => {
    if (!canPromptNative) return;
    setIsInstallTextExpanded(true);
    const timer = window.setTimeout(() => {
      setIsInstallTextExpanded(false);
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [canPromptNative]);

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  useEffect(() => {
    setIsContactSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    const openIosGuide = () => setIsIosGuideOpen(true);
    window.addEventListener('zp-open-ios-install-guide', openIosGuide);
    return () => window.removeEventListener('zp-open-ios-install-guide', openIosGuide);
  }, []);

  useEffect(() => {
    if (!isContactSheetOpen && !isIosGuideOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsContactSheetOpen(false);
        setIsIosGuideOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isContactSheetOpen, isIosGuideOpen]);

  const rawPhone = settings.phone || settings.salesHelpline || '+91 99091 60190';
  const telHref = `tel:${rawPhone.replace(/[^0-9+]/g, '') || '+919909160190'}`;

  const handleOpenEnquiry = () => {
    setIsContactSheetOpen(false);
    openFranchiseModal();
  };

  const handleInstallAction = () => {
    setIsContactSheetOpen(false);
    if (canPromptNative) {
      void promptInstall();
      return;
    }
    if (canShowIosGuide) {
      setIsIosGuideOpen(true);
    }
  };

  const handleOpenWhatsAppComposer = () => {
    setIsContactSheetOpen(false);
    window.dispatchEvent(new Event('zp-open-whatsapp-chat'));
  };

  const isProductDetailPage = pathname.startsWith('/products/') && !pathname.startsWith('/products/category/');

  return (
    <>
      {!isOnline && (
        <div className="zp-offline-pill" role="status" aria-live="polite">
          <WifiOff size={13} />
          <span>Offline Mode • Browsing saved app view</span>
        </div>
      )}

      {/* Desktop / Tablet (>768px) subtle Install App FAB; hidden on <=768px to keep mobile chrome clean */}
      {canPromptNative && (
        <button
          type="button"
          onClick={() => {
            void promptInstall();
          }}
          className={`zp-pwa-install-fab ${isInstallTextExpanded ? 'is-expanded' : 'is-icon-only'} ${isProductDetailPage ? 'is-above-product-bar' : ''}`}
          aria-label="App Install"
          title="App Install"
        >
          <span className="zp-pwa-install-icon-wrap" aria-hidden="true">
            <Download size={18} strokeWidth={2.3} />
          </span>
          <span className="zp-pwa-install-text">App Install</span>
        </button>
      )}

      <nav aria-label="Mobile App Navigation" className="zp-mobile-app-bottom-nav">
        <Link to="/" className={`zp-app-tab ${isActive('/') ? 'is-active' : ''}`}>
          <span className="zp-app-tab-icon-pill">
            <Home size={18} strokeWidth={isActive('/') ? 2.4 : 1.9} />
          </span>
          <span>Home</span>
        </Link>

        <Link to="/products" className={`zp-app-tab ${isActive('/products') ? 'is-active' : ''}`}>
          <span className="zp-app-tab-icon-pill">
            <Pill size={18} strokeWidth={isActive('/products') ? 2.4 : 1.9} />
          </span>
          <span>Catalog</span>
        </Link>

        <button
          type="button"
          onClick={handleOpenEnquiry}
          className="zp-app-tab zp-app-tab-cta"
          aria-label="Stockist & Wholesale Enquiry"
        >
          <span className="zp-app-tab-cta-pill">
            <Send size={15} strokeWidth={2.2} />
          </span>
          <span>Enquire</span>
        </button>

        <Link to="/about" className={`zp-app-tab ${isActive('/about') ? 'is-active' : ''}`}>
          <span className="zp-app-tab-icon-pill">
            <Info size={18} strokeWidth={isActive('/about') ? 2.4 : 1.9} />
          </span>
          <span>About</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsContactSheetOpen((prev) => !prev)}
          className={`zp-app-tab ${isContactSheetOpen || isActive('/contact') ? 'is-active' : ''}`}
          aria-label="Open 1-Tap Quick Contact Menu"
          aria-expanded={isContactSheetOpen}
        >
          <span className="zp-app-tab-icon-pill">
            <PhoneCall size={18} strokeWidth={isContactSheetOpen || isActive('/contact') ? 2.4 : 1.9} />
          </span>
          <span>Contact</span>
        </button>
      </nav>

      {isContactSheetOpen && (
        <BodyPortal>
          <div
            className="zp-contact-sheet-backdrop"
            role="presentation"
            onClick={() => setIsContactSheetOpen(false)}
          >
            <div
              className="zp-contact-sheet-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Quick Contact & Support Options"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="zp-contact-sheet-handle" aria-hidden="true" />

              <div className="zp-contact-sheet-header">
                <div className="zp-contact-sheet-brand">
                  <img
                    src="/icon-512x512.png"
                    alt="Zeal Pharmacure"
                    className="zp-contact-sheet-avatar"
                  />
                  <div className="zp-contact-sheet-brand-text">
                    <div className="zp-contact-sheet-title-row">
                      <h3 className="zp-contact-sheet-title">Zeal Pharmacure</h3>
                      <span className="zp-contact-online-pill">
                        <span className="zp-contact-online-dot" aria-hidden="true" />
                        Online
                      </span>
                    </div>
                    <p className="zp-contact-sheet-subtitle">Surat HQ &bull; ISO 9001:2015</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsContactSheetOpen(false)}
                  className="zp-contact-sheet-close"
                  aria-label="Close Quick Contact Sheet"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="zp-contact-quick-grid">
                <a
                  href={telHref}
                  className="zp-contact-quick-tile is-call"
                  onClick={() => setIsContactSheetOpen(false)}
                >
                  <span className="zp-contact-quick-icon is-call">
                    <PhoneCall size={18} strokeWidth={2.2} />
                  </span>
                  <span className="zp-contact-quick-copy">
                    <strong>Call Now</strong>
                    <small>{rawPhone}</small>
                  </span>
                </a>

                <button
                  type="button"
                  className="zp-contact-quick-tile is-wa"
                  onClick={handleOpenWhatsAppComposer}
                >
                  <span className="zp-contact-quick-icon is-wa">
                    <WhatsAppIcon size={18} color="#FFFFFF" />
                  </span>
                  <span className="zp-contact-quick-copy" style={{ textAlign: 'left' }}>
                    <strong>WhatsApp</strong>
                    <small>Rate List &amp; Chat</small>
                  </span>
                </button>
              </div>

              <div className="zp-contact-group-list">
                <button type="button" onClick={handleOpenEnquiry} className="zp-contact-group-row">
                  <span className="zp-contact-group-icon is-enquiry">
                    <Send size={16} />
                  </span>
                  <span className="zp-contact-group-copy">
                    <strong>Request Stockist / Wholesale Enquiry</strong>
                    <small>Submit city, drug licence &amp; wholesale requirement</small>
                  </span>
                  <ChevronRight size={16} className="zp-contact-group-arrow" />
                </button>

                <button
                  type="button"
                  onClick={handleOpenWhatsAppComposer}
                  className="zp-contact-group-row"
                >
                  <span className="zp-contact-group-icon" style={{ background: '#16A34A' }}>
                    <MessageCircle size={16} />
                  </span>
                  <span className="zp-contact-group-copy">
                    <strong>WhatsApp Topic Assistant</strong>
                    <small>Stockist, Bulk Mfg, Price List or MR Openings</small>
                  </span>
                  <ChevronRight size={16} className="zp-contact-group-arrow" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsContactSheetOpen(false);
                    navigate('/contact');
                  }}
                  className="zp-contact-group-row"
                >
                  <span className="zp-contact-group-icon is-map">
                    <MapPin size={16} />
                  </span>
                  <span className="zp-contact-group-copy">
                    <strong>Office Location &amp; Map</strong>
                    <small>{VERIFIED_CORPORATE_ADDRESS}</small>
                  </span>
                  <ChevronRight size={16} className="zp-contact-group-arrow" />
                </button>

                {canInstallOrGuide && (
                  <button
                    type="button"
                    onClick={handleInstallAction}
                    className="zp-contact-group-row"
                  >
                    <span className="zp-contact-group-icon is-install">
                      <Download size={16} />
                    </span>
                    <span className="zp-contact-group-copy">
                      <strong>Install Zeal Pharma App</strong>
                      <small>
                        {canShowIosGuide
                          ? 'Add to iPhone Home Screen in 2 quick taps'
                          : 'Add directly to your phone home screen'}
                      </small>
                    </span>
                    <ChevronRight size={16} className="zp-contact-group-arrow" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </BodyPortal>
      )}

      {isIosGuideOpen && (
        <BodyPortal>
          <div
            className="zp-contact-sheet-backdrop"
            role="presentation"
            onClick={() => setIsIosGuideOpen(false)}
          >
            <div
              className="zp-contact-sheet-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Install Zeal Pharma App on iPhone or iPad"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="zp-contact-sheet-handle" aria-hidden="true" />
              <div className="zp-contact-sheet-header">
                <div className="zp-contact-sheet-brand">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Zeal Pharma"
                    className="zp-contact-sheet-avatar"
                  />
                  <div className="zp-contact-sheet-brand-text">
                    <h3 className="zp-contact-sheet-title">Install Zeal Pharma App</h3>
                    <p className="zp-contact-sheet-subtitle">iPhone / iPad Safari Guide</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsIosGuideOpen(false)}
                  className="zp-contact-sheet-close"
                  aria-label="Close Install Guide"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="zp-ios-guide-steps">
                <div className="zp-ios-guide-step">
                  <span className="zp-ios-guide-num">1</span>
                  <div className="zp-ios-guide-copy">
                    <strong>Tap the Share icon</strong> in Safari&apos;s bottom toolbar
                    <span className="zp-ios-inline-chip"><Share size={13} /> Share</span>
                  </div>
                </div>
                <div className="zp-ios-guide-step">
                  <span className="zp-ios-guide-num">2</span>
                  <div className="zp-ios-guide-copy">
                    Scroll down and tap <strong>Add to Home Screen</strong>
                    <span className="zp-ios-inline-chip"><PlusSquare size={13} /> Add to Home Screen</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsIosGuideOpen(false)}
                className="zp-ios-guide-done-btn"
              >
                Got it
              </button>
            </div>
          </div>
        </BodyPortal>
      )}
    </>
  );
};
