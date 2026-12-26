import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, FileDown, Send } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { buildWhatsAppBusinessUrl } from '../../utils/pharmaUtils';
import { WhatsAppIcon } from '../common';

/**
 * Native mobile-app style 4-tile Quick Launcher shown on mobile/tablet (<= 768px)
 * right above categories so visitors access Catalog, Price List PDF, Stockist Form, and WhatsApp in 1 tap.
 * Hidden on desktop via .zp-mobile-quick-launcher CSS.
 */
export const MobileAppQuickActions: React.FC = () => {
  const navigate = useNavigate();
  const { settings, openFranchiseModal } = useSiteSettings();

  const rawPhone = settings.whatsappNumber || settings.phone || '+91 99091 60190';
  const whatsappUrl = buildWhatsAppBusinessUrl(
    rawPhone,
    'Hello Zeal Pharmacure team! Please share your wholesale catalog, stockist margin, and product availability.'
  );

  return (
    <section className="zp-mobile-quick-launcher" aria-label="Quick App Actions">
      <div className="container">
        <div className="zp-quick-launcher-grid">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="zp-quick-launcher-tile"
          >
            <span className="zp-quick-launcher-icon is-violet">
              <Pill size={18} strokeWidth={2.2} />
            </span>
            <span className="zp-quick-launcher-label">Catalog</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/products?open=catalog-pdf')}
            className="zp-quick-launcher-tile"
          >
            <span className="zp-quick-launcher-icon is-emerald">
              <FileDown size={18} strokeWidth={2.2} />
            </span>
            <span className="zp-quick-launcher-label">Price List</span>
          </button>

          <button
            type="button"
            onClick={openFranchiseModal}
            className="zp-quick-launcher-tile"
          >
            <span className="zp-quick-launcher-icon is-blue">
              <Send size={17} strokeWidth={2.2} />
            </span>
            <span className="zp-quick-launcher-label">Stockist</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="zp-quick-launcher-tile"
          >
            <span className="zp-quick-launcher-icon is-wa">
              <WhatsAppIcon size={18} color="#FFFFFF" />
            </span>
            <span className="zp-quick-launcher-label">WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};
