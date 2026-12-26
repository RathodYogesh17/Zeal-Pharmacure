import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Pill, Send, Info, PhoneCall, MapPin, X, ChevronRight, ShieldCheck, Download } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { BodyPortal, WhatsAppIcon } from '../common';
import { buildWhatsAppBusinessUrl, VERIFIED_CORPORATE_ADDRESS } from '../../utils/pharmaUtils';
import { usePwaInstall } from '../../utils/pwaInstall';

/**
 * Native app-style bottom tab navigation + 1-Tap Quick Contact Action Sheet
 * rendered across mobile and tablet screens (<= 768px via common.css).
 */
export const MobileAppBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { settings, openFranchiseModal } = useSiteSettings();
  const {
    isIosSafari,
    isInstalled,
    isInstallHelpOpen,
    promptInstall,
    closeInstallHelpModal,
  } = usePwaInstall();
  const [isContactSheetOpen, setIsContactSheetOpen] = useState(false);
  const [isInstallTextExpanded, setIsInstallTextExpanded] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsInstallTextExpanded(false);
    }, 10000);
    return () => window.clearTimeout(timer);
  }, []);

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  useEffect(() => {
    setIsContactSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isContactSheetOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsContactSheetOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isContactSheetOpen]);

  const rawPhone = settings.phone || settings.salesHelpline || '+91 99091 60190';
  const telHref = `tel:${rawPhone.replace(/[^0-9+]/g, '') || '+919909160190'}`;
  const whatsappUrl = buildWhatsAppBusinessUrl(
    settings.whatsappNumber || rawPhone,
    'Hello Zeal Pharmacure team, I would like product details, wholesale rates, and stockist distribution information.'
  );

  const handleOpenEnquiry = () => {
    setIsContactSheetOpen(false);
    openFranchiseModal();
  };

  const isProductDetailPage = pathname.startsWith('/products/') && !pathname.startsWith('/products/category/');

  return (
    <>
      {!isInstalled && (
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
          <Home size={18} strokeWidth={isActive('/') ? 2.4 : 1.9} />
          <span>Home</span>
        </Link>

        <Link to="/products" className={`zp-app-tab ${isActive('/products') ? 'is-active' : ''}`}>
          <Pill size={18} strokeWidth={isActive('/products') ? 2.4 : 1.9} />
          <span>Products</span>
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
          <Info size={18} strokeWidth={isActive('/about') ? 2.4 : 1.9} />
          <span>About</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsContactSheetOpen((prev) => !prev)}
          className={`zp-app-tab ${isContactSheetOpen || isActive('/contact') ? 'is-active' : ''}`}
          aria-label="Open 1-Tap Quick Contact Menu"
          aria-expanded={isContactSheetOpen}
        >
          <PhoneCall size={18} strokeWidth={isContactSheetOpen || isActive('/contact') ? 2.4 : 1.9} />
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
                <div>
                  <div className="zp-contact-sheet-badge">
                    <ShieldCheck size={12} />
                    <span>Instant Desk Connect</span>
                  </div>
                  <h3 className="zp-contact-sheet-title">Connect with Zeal Pharmacure</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsContactSheetOpen(false)}
                  className="zp-contact-sheet-close"
                  aria-label="Close Quick Contact Sheet"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="zp-contact-sheet-actions">
                <a href={telHref} className="zp-contact-sheet-item is-call" onClick={() => setIsContactSheetOpen(false)}>
                  <span className="zp-contact-sheet-icon is-call">
                    <PhoneCall size={19} />
                  </span>
                  <span className="zp-contact-sheet-copy">
                    <strong>1-Tap Call Sales Helpline</strong>
                    <small>{rawPhone} &bull; Direct Office Line</small>
                  </span>
                  <ChevronRight size={16} className="zp-contact-sheet-arrow" />
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zp-contact-sheet-item is-wa"
                  onClick={() => setIsContactSheetOpen(false)}
                >
                  <span className="zp-contact-sheet-icon is-wa">
                    <WhatsAppIcon size={19} color="#FFFFFF" />
                  </span>
                  <span className="zp-contact-sheet-copy">
                    <strong>WhatsApp Product &amp; Rate List</strong>
                    <small>Instant catalog, pricing &amp; stockist availability</small>
                  </span>
                  <ChevronRight size={16} className="zp-contact-sheet-arrow" />
                </a>

                <button type="button" onClick={handleOpenEnquiry} className="zp-contact-sheet-item is-enquiry">
                  <span className="zp-contact-sheet-icon is-enquiry">
                    <Send size={18} />
                  </span>
                  <span className="zp-contact-sheet-copy">
                    <strong>Request Stockist / Wholesale Enquiry</strong>
                    <small>Submit city, drug licence &amp; wholesale requirement</small>
                  </span>
                  <ChevronRight size={16} className="zp-contact-sheet-arrow" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsContactSheetOpen(false);
                    navigate('/contact');
                  }}
                  className="zp-contact-sheet-item"
                >
                  <span className="zp-contact-sheet-icon">
                    <MapPin size={18} />
                  </span>
                  <span className="zp-contact-sheet-copy">
                    <strong>Office Address, Map &amp; Support</strong>
                    <small>{VERIFIED_CORPORATE_ADDRESS}</small>
                  </span>
                  <ChevronRight size={16} className="zp-contact-sheet-arrow" />
                </button>

                {!isInstalled && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsContactSheetOpen(false);
                      void promptInstall();
                    }}
                    className="zp-contact-sheet-item is-install"
                  >
                    <span className="zp-contact-sheet-icon is-install">
                      <Download size={18} />
                    </span>
                    <span className="zp-contact-sheet-copy">
                      <strong>Install Zeal Pharma App (Free)</strong>
                      <small>Add Zeal Pharmacure icon to your phone home screen</small>
                    </span>
                    <ChevronRight size={16} className="zp-contact-sheet-arrow" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </BodyPortal>
      )}

      {isInstallHelpOpen && (
        <BodyPortal>
          <div
            className="zp-contact-sheet-backdrop"
            role="presentation"
            onClick={closeInstallHelpModal}
          >
            <div
              className="zp-contact-sheet-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Install Zeal Pharma App Guide"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="zp-contact-sheet-handle" aria-hidden="true" />
              <div className="zp-contact-sheet-header">
                <div>
                  <div className="zp-contact-sheet-badge">
                    <Download size={12} />
                    <span>100% Free App Install</span>
                  </div>
                  <h3 className="zp-contact-sheet-title">Install Zeal Pharmacure App</h3>
                </div>
                <button
                  type="button"
                  onClick={closeInstallHelpModal}
                  className="zp-contact-sheet-close"
                  aria-label="Close Install Guide"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="zp-contact-sheet-actions">
                {isIosSafari ? (
                  <div className="zp-contact-sheet-item is-install">
                    <span className="zp-contact-sheet-icon is-install">
                      <Download size={18} />
                    </span>
                    <span className="zp-contact-sheet-copy">
                      <strong>iPhone / iPad (Safari)</strong>
                      <small style={{ whiteSpace: 'normal' }}>
                        1. Tap the Share button at the bottom of Safari. 2. Scroll and tap &ldquo;Add to Home Screen&rdquo;.
                      </small>
                    </span>
                  </div>
                ) : (
                  <div className="zp-contact-sheet-item is-install">
                    <span className="zp-contact-sheet-icon is-install">
                      <Download size={18} />
                    </span>
                    <span className="zp-contact-sheet-copy">
                      <strong>Android Chrome / Edge Browser</strong>
                      <small style={{ whiteSpace: 'normal' }}>
                        1. Tap the top-right browser menu (&#8942;). 2. Select &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;.
                      </small>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </BodyPortal>
      )}
    </>
  );
};
