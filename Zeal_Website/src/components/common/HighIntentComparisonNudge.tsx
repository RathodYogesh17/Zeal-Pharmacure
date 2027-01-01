import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { readRecentlyViewedProducts, type IRecentlyViewedItem } from '../../utils/pharmaUtils';
import { trackConversionEvent } from '../../utils/analytics';
import { WhatsAppIcon } from './WhatsAppIcon';

const DISMISS_KEY = 'zp_intent_nudge_dismissed';
const SUBMITTED_KEY = 'zp_enquiry_submitted';

const isSuppressedRoute = (pathname: string): boolean => {
  const isProductDetail =
    pathname.startsWith('/products/') && !pathname.startsWith('/products/category/');
  return (
    isProductDetail ||
    pathname.startsWith('/stockist-enquiry') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/profile')
  );
};

/**
 * Compact, session-once floating nudge shown when a buyer has inspected
 * 2+ formulations in this browser session and has not yet submitted an enquiry.
 */
export const HighIntentComparisonNudge: React.FC = () => {
  const { pathname } = useLocation();
  const { openFranchiseModal, settings } = useSiteSettings();
  const [recentItems, setRecentItems] = useState<IRecentlyViewedItem[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (
        sessionStorage.getItem(DISMISS_KEY) === '1' ||
        sessionStorage.getItem(SUBMITTED_KEY) === '1'
      ) {
        setVisible(false);
        return;
      }
    } catch {
      return;
    }

    if (isSuppressedRoute(pathname)) {
      setVisible(false);
      return;
    }

    const items = readRecentlyViewedProducts();
    setRecentItems(items);
    if (items.length < 2) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => setVisible(true), 1200);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (!visible || recentItems.length < 2) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setVisible(false);
  };

  const handleOpenRateSheet = () => {
    trackConversionEvent('comparison_nudge_rate_sheet', { count: recentItems.length });
    dismiss();
    openFranchiseModal();
  };

  const handleWhatsAppRateSheet = () => {
    const names = recentItems
      .slice(0, 3)
      .map((item) => item.name)
      .filter(Boolean)
      .join(', ');
    const text = `Hello Zeal Pharmacure! I was comparing ${names} (${recentItems.length} products viewed). Please share your complete wholesale PTR/PTS price list & stockist terms.`;
    const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
    trackConversionEvent('comparison_nudge_whatsapp', { count: recentItems.length });
    dismiss();
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <aside className="zp-intent-nudge" aria-label="Compare formulations & get wholesale rate list">
      <div className="zp-intent-nudge-top">
        <span className="zp-intent-nudge-pill">
          <Sparkles size={11} />
          {recentItems.length} Formulations Viewed
        </span>
        <button
          type="button"
          onClick={dismiss}
          className="zp-intent-nudge-close"
          aria-label="Dismiss rate list prompt"
        >
          <X size={14} />
        </button>
      </div>

      <p className="zp-intent-nudge-title">
        Need PTR / PTS rates for {recentItems[0]?.name} &amp; {recentItems.length - 1} more?
      </p>

      <div className="zp-intent-nudge-actions">
        <button type="button" onClick={handleOpenRateSheet} className="zp-intent-nudge-primary">
          <span>Get Rate Sheet</span>
          <ArrowRight size={13} />
        </button>
        <button
          type="button"
          onClick={handleWhatsAppRateSheet}
          className="zp-intent-nudge-wa"
          aria-label="Request comparison rate sheet on WhatsApp"
        >
          <WhatsAppIcon size={14} />
          <span>WhatsApp</span>
        </button>
      </div>
    </aside>
  );
};
