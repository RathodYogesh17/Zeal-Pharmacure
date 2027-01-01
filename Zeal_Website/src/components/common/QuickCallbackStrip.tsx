import React, { useState, useEffect, useRef } from 'react';
import { PhoneCall, Send, CheckCircle2, AlertCircle, Sparkles, ChevronDown } from 'lucide-react';
import type { IProduct } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { enquiryService } from '../../api/enquiryService';
import { validateB2BCustomerFields } from '../../utils/pharmaUtils';
import { trackConversionEvent } from '../../utils/analytics';
import { WhatsAppIcon } from './WhatsAppIcon';

interface QuickCallbackStripProps {
  product?: IProduct | null;
  selectedQuantity?: string;
  source?: 'PRODUCT_PAGE' | 'WEBSITE';
  heading?: string;
  subheading?: string;
}

export const QuickCallbackStrip: React.FC<QuickCallbackStripProps> = ({
  product,
  selectedQuantity,
  source = 'WEBSITE',
  heading,
  subheading,
}) => {
  const { user } = useAuth();
  const { settings } = useSiteSettings();
  const submittingRef = useRef(false);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [mobileExpanded, setMobileExpanded] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const { errors, sanitized } = validateB2BCustomerFields(
      {
        fullName: name,
        phone,
        email: user?.email || 'callback@zealpharmacure.com',
        city,
        state: 'Gujarat',
      },
      user
    );

    if (errors.fullName) {
      setErrorMsg(errors.fullName);
      return;
    }
    if (errors.phone) {
      setErrorMsg(errors.phone);
      return;
    }
    if (errors.city) {
      setErrorMsg(errors.city);
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const qtyText = selectedQuantity?.trim() ? ` | Qty: ${selectedQuantity.trim()}` : '';
      const msg = product
        ? `Quick Wholesale Rate Callback requested for ${product.name}${qtyText} from ${city.trim()}`
        : `Quick Wholesale Rate List & Stockist Callback requested from ${city.trim()}`;

      await enquiryService.submitProductEnquiry({
        enquiryType: product ? 'SINGLE_PRODUCT' : 'GENERAL',
        productId: product?._id,
        name: sanitized.effectiveName,
        phone: sanitized.cleanPhone,
        ...(user?.email ? { email: user.email } : {}),
        city: city.trim(),
        state: 'Gujarat',
        message: msg,
        source: product ? source : 'QUICK_CALLBACK',
        isConfirmed: true,
      });

      trackConversionEvent('quick_callback_submit', { label: product ? (product.slug || product.name) : 'general_rate_list' });
      setSuccessMsg(
        product
          ? `Callback confirmed for ${product.name}! Our Surat wholesale team will call/WhatsApp +91 ${sanitized.cleanPhone} shortly.`
          : `Callback confirmed! Our Surat wholesale desk will contact +91 ${sanitized.cleanPhone} shortly with the latest rate list.`
      );
      if (!user) {
        setName('');
        setPhone('');
      }
      setCity('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit request. Please try again.');
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const handleQuickWhatsApp = () => {
    const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
    const text = product
      ? `Hello Zeal Pharmacure! Please share wholesale rate & stockist details for ${product.name}${selectedQuantity ? ` (${selectedQuantity})` : ''}${city ? ` - City: ${city}` : ''}.`
      : `Hello Zeal Pharmacure! Please share your latest wholesale product price list & stockist terms${city ? ` for ${city}` : ''}.`;
    trackConversionEvent('quick_callback_whatsapp', { label: product ? (product.slug || product.name) : 'general_rate_list' });
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const isExpandedOnMobile = mobileExpanded || Boolean(errorMsg) || Boolean(successMsg);

  return (
    <section
      className={`zp-quick-callback-strip ${isExpandedOnMobile ? 'is-mobile-expanded' : 'is-mobile-collapsed'}`}
      aria-label="Quick Wholesale Rate Callback"
    >
      <div className="zp-qcb-header">
        <div>
          <div className="zp-qcb-eyebrow">
            <Sparkles size={12} />
            <span>15-Second Wholesale Callback</span>
          </div>
          <h3 className="zp-qcb-title">
            {heading ||
              (product
                ? `Get Wholesale Rate for ${product.name}`
                : 'Get Latest Wholesale Rate List & Stockist Margin')}
          </h3>
          <p className="zp-qcb-sub">
            {subheading ||
              'Enter your name, mobile number & city — our Surat dispatch desk calls back in minutes. No login needed.'}
          </p>
        </div>

        <div className="zp-qcb-header-actions">
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="zp-qcb-toggle-btn"
            aria-expanded={isExpandedOnMobile}
          >
            <PhoneCall size={13} />
            <span>{isExpandedOnMobile ? 'Hide Form' : 'Request Callback'}</span>
            <ChevronDown
              size={14}
              style={{
                transform: isExpandedOnMobile ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
              }}
            />
          </button>

          <button
            type="button"
            onClick={handleQuickWhatsApp}
            className="zp-qcb-wa-btn"
            title="Instant WhatsApp Rate Enquiry"
          >
            <WhatsAppIcon size={16} />
            <span>WhatsApp Rate</span>
          </button>
        </div>
      </div>

      <div className="zp-qcb-collapsible-body">

      {errorMsg && (
        <div className="zp-qcb-alert is-error">
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg ? (
        <div className="zp-qcb-alert is-success">
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>{successMsg}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="zp-qcb-form" noValidate>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Your Full Name *"
            aria-label="Full Name"
            className="zp-qcb-input"
          />
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="10-Digit Mobile / WhatsApp *"
            aria-label="Mobile Number"
            className="zp-qcb-input"
          />
          <input
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Your City / District *"
            aria-label="City"
            className="zp-qcb-input"
          />
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary zp-qcb-submit"
          >
            {loading ? <Send size={14} /> : <PhoneCall size={14} />}
            <span>{loading ? 'Sending...' : 'Get Callback'}</span>
          </button>
        </form>
      )}
      </div>
    </section>
  );
};
