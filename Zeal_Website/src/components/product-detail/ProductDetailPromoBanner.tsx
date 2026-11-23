import React from 'react';
import { Award, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getMediaUrl } from '../../utils/mediaUtils';

interface ProductDetailPromoBannerProps {
  onClaimMonopoly: () => void;
  categoryName?: string;
}

export const ProductDetailPromoBanner: React.FC<ProductDetailPromoBannerProps> = ({
  onClaimMonopoly,
  categoryName = 'Therapeutic',
}) => {
  const { settings } = useSiteSettings();
  const bannerImg = getMediaUrl((settings as any)?.promoBanners?.cardMonopoly, '/banners/card_stockist_medical_green.jpg');

  const handleDirectWhatsAppMonopoly = () => {
    const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
    const waText = [
      `*Hello Zeal Pharmacure Franchise Desk,*`,
      ``,
      `I am interested in securing exclusive territorial PCD Monopoly rights for the *${categoryName}* range in my district.`,
      ``,
      `📍 *My District / City:* [Please type your city/state here]`,
      ``,
      `Kindly share your product list, net price structure, and monopoly eligibility criteria.`,
      `Thank you!`,
    ].join('\n');
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(waText)}`, '_blank');
  };
  return (
    <div
      className="zp-product-promo-banner"
      style={{
        background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
        border: '1.5px solid #A7F3D0',
        position: 'relative',
        boxShadow: '0 10px 30px -8px rgba(5, 150, 105, 0.12)',
        margin: '32px 0',
      }}
    >
      <div style={{ position: 'relative', zIndex: 2, maxWidth: '620px' }}>
        {/* Top Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
          <div
            style={{
              background: '#059669',
              color: '#FFFFFF',
              padding: '4px 12px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              letterSpacing: '0.04em',
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            }}
          >
            <Award size={14} />
            <span>EXCLUSIVE TERRITORY MONOPOLY RIGHTS</span>
          </div>

          <span
            style={{
              background: '#FFFFFF',
              border: '1px solid #A7F3D0',
              padding: '4px 12px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#065F46',
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            }}
          >
            High Margin {categoryName} Range
          </span>
        </div>

        {/* Title */}
        <h3
          style={{
            fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            fontSize: 'clamp(22px, 3vw, 30px)',
            fontWeight: 900,
            color: '#064E3B',
            lineHeight: 1.2,
            letterSpacing: '-0.5px',
            marginBottom: '10px',
          }}
        >
          Secure Exclusive Distribution Rights for Your District
        </h3>

        <p
          style={{
            fontFamily: 'var(--font-body, "Plus Jakarta Sans", sans-serif)',
            fontSize: '14px',
            color: '#047857',
            lineHeight: 1.6,
            marginBottom: '20px',
          }}
        >
          Partner directly with Zeal Pharmacure. Enjoy 100% territorial price protection, zero internal competition, full promotional visual aids, and reliable Pan-India distribution dispatch from our Surat Central Depot.
        </p>

        {/* Key Feature Checks */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#065F46' }}>
            <CheckCircle2 size={15} style={{ color: '#059669' }} />
            <span>Zero Competitor Guarantee</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#065F46' }}>
            <CheckCircle2 size={15} style={{ color: '#059669' }} />
            <span>Direct Brand Wholesale Pricing</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#065F46' }}>
            <ShieldCheck size={15} style={{ color: '#059669' }} />
            <span>WHO-GMP &amp; DCGI Approved</span>
          </div>
        </div>

        {/* CTA Button Group */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onClaimMonopoly}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '999px',
              background: '#059669',
              color: '#FFFFFF',
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
              fontSize: '13.5px',
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 6px 18px rgba(5, 150, 105, 0.35)',
              transition: 'all 0.2s ease',
            }}
          >
            <span>Apply for Monopoly Territory</span>
            <ArrowRight size={15} />
          </button>

          <button
            type="button"
            onClick={handleDirectWhatsAppMonopoly}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 22px',
              borderRadius: '999px',
              background: '#FFFFFF',
              color: '#065F46',
              border: '1.5px solid #10B981',
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
              fontSize: '13.5px',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.12)',
              transition: 'all 0.2s ease',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#059669">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
            <span>Chat on WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Right Side Formulation Image with Mask */}
      <div
        className="zp-product-promo-banner-bg-img"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: '45%',
          zIndex: 1,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <img
          src={bannerImg}
          alt="Zeal Pharma Monopoly Formulations"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            imageRendering: '-webkit-optimize-contrast',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.1) 12%, rgba(0,0,0,0.8) 40%, #000000 70%)',
            maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.1) 12%, rgba(0,0,0,0.8) 40%, #000000 70%)',
          }}
        />
      </div>
    </div>
  );
};
