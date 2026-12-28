import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getMediaUrl } from '../../utils/mediaUtils';
import { AutoSnapCarousel } from '../common/AutoSnapCarousel';
import './ContactStyles.css';

export interface ContactFeatureBannersProps {
  onOpenFranchise: () => void;
  onRequestInstitutional: () => void;
}

interface ContactSeamlessFeatureItem {
  badgeIcon: React.ReactNode;
  badgeText: string;
  badgeColor: string;
  title: string;
  desc: string;
  btnText: string;
  btnBg: string;
  btnShadow: string;
  bg: string;
  border: string;
  shadow: string;
  image: string;
  alt: string;
  action: 'franchise' | 'institutional';
}

const getSeamlessFeatures = (): ContactSeamlessFeatureItem[] => [
  {
    badgeIcon: <Sparkles size={14} style={{ color: '#059669' }} />,
    badgeText: 'STOCKIST & DISTRIBUTION PARTNERSHIP',
    badgeColor: '#059669',
    title: 'Exclusive Stockist &\nDistribution Opportunities',
    desc: 'Build your pharmaceutical distribution business with authorized territory-based stockist opportunities, competitive wholesale pricing and dedicated business support (subject to approval and formal agreement).',
    btnText: 'Apply for Stockist / Distributor',
    btnBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    btnShadow: '0 4px 14px rgba(5, 150, 105, 0.3)',
    bg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 50%, #E6FFFA 100%)',
    border: '#A7F3D0',
    shadow: '0 8px 24px rgba(5, 150, 105, 0.08)',
    image: '/banners/card_monopoly_formulations.jpg',
    alt: 'Zeal Pharmacure Pharmaceutical Formulations and Stockist Portfolio',
    action: 'franchise',
  },
  {
    badgeIcon: <ShieldCheck size={14} style={{ color: 'var(--zp-primary)' }} />,
    badgeText: 'THIRD-PARTY MFG. & BULK SUPPLY',
    badgeColor: 'var(--zp-primary)',
    title: 'Institutional & Bulk\nPharmaceutical Supply',
    desc: 'Explore pharmaceutical product sourcing and bulk supply opportunities for hospitals, healthcare institutions and authorized business buyers through our third-party manufacturing partnerships.',
    btnText: 'Request Institutional Enquiry',
    btnBg: 'linear-gradient(135deg, #7C3AED 0%, #7C3AED 100%)',
    btnShadow: '0 4px 14px rgba(124, 58, 237, 0.3)',
    bg: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 50%, #DDD6FE 100%)',
    border: '#DDD6FE',
    shadow: '0 8px 24px rgba(124, 58, 237, 0.08)',
    image: '/banners/card_institutional_formulations.jpg',
    alt: 'Zeal Pharmacure Institutional and Bulk Pharmaceutical Formulations',
    action: 'institutional',
  },
];

export const ContactFeatureBanners: React.FC<ContactFeatureBannersProps> = ({
  onOpenFranchise,
  onRequestInstitutional,
}) => {
  const { settings } = useSiteSettings();
  const SEAMLESS_FEATURES = getSeamlessFeatures().map((feat, idx) => ({
    ...feat,
    image: idx === 0
      ? getMediaUrl((settings as any)?.promoBanners?.cardMonopoly, feat.image)
      : getMediaUrl((settings as any)?.promoBanners?.cardInstitutional, feat.image),
  }));
  return (
    <section className="container zp-contact-features-section" style={{ marginTop: '48px', marginBottom: '16px' }}>
      <AutoSnapCarousel
        itemCount={SEAMLESS_FEATURES.length}
        intervalMs={5000}
        trackClassName="zp-contact-features-grid"
        dotColor="#059669"
      >
        {SEAMLESS_FEATURES.map((feat, idx) => (
          <div
            key={idx}
            className="zp-contact-seamless-card"
            style={{
              background: feat.bg,
              border: `1.5px solid ${feat.border}`,
              boxShadow: feat.shadow,
            }}
          >
            {/* Left Content (Text, Badges, CTAs) */}
            <div className="zp-contact-seamless-content">
              <span className="zp-contact-seamless-badge" style={{ color: feat.badgeColor }}>
                {feat.badgeIcon}
                <span>{feat.badgeText}</span>
              </span>

              <h3 className="zp-contact-seamless-title" style={{ whiteSpace: 'pre-line' }}>
                {feat.title}
              </h3>

              <p className="zp-contact-seamless-desc">
                {feat.desc}
              </p>

              <button
                type="button"
                onClick={feat.action === 'franchise' ? onOpenFranchise : onRequestInstitutional}
                className="zp-contact-seamless-btn"
                style={{
                  background: feat.btnBg,
                  boxShadow: feat.btnShadow,
                }}
              >
                <span>{feat.btnText}</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Right Side Seamless Bleed Image (Exactly like Product Hero Banner) */}
            <div className="zp-contact-seamless-img-wrap">
              <img
                src={feat.image}
                alt={feat.alt}
                className="zp-contact-seamless-img"
              />
            </div>
          </div>
        ))}
      </AutoSnapCarousel>
    </section>
  );
};
