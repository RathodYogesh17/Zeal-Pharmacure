import React, { useState, useMemo } from 'react';
import { Sparkles, Send, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../../../context/SiteSettingsContext';
import { getMediaUrl } from '../../../utils/mediaUtils';
import { resolveProductBanners, THEME_PALETTES } from '../../../utils/productBannerMatcher';
import { buildDirect1ClickWhatsAppMessage } from '../../../utils/whatsappMessageBuilder';
import type { IProduct } from '../../../types';
import './ProductBanners.css';

export interface ProductHeroBannersProps {
  products: IProduct[];
  onEnquireProduct: (p: IProduct) => void;
  onOpenFranchise: () => void;
  onScrollToCatalog: () => void;
  onViewProduct?: (p: IProduct) => void;
}

export const ProductHeroBanners: React.FC<ProductHeroBannersProps> = ({
  products,
  onEnquireProduct,
  onOpenFranchise,
  onScrollToCatalog,
  onViewProduct,
}) => {
  const { settings } = useSiteSettings();
  const [activeBannerDot, setActiveBannerDot] = useState(0);

  // Dynamic banner resolution with product-matched color themes
  const banners = useMemo(() => resolveProductBanners(products, settings), [products, settings]);

  const dynamicHeroSlides = useMemo(() => [
    {
      badge: banners.multivitamin.badge,
      title: banners.multivitamin.title,
      subtitle: banners.multivitamin.subtitle || 'Multivitamin, Multimineral, Grape Seed Extract & Antioxidant Tablets.',
      image: banners.multivitamin.image,
      product: banners.multivitamin.product,
      theme: banners.multivitamin.theme,
    },
    {
      badge: 'WELLNESS & IMMUNITY RANGE',
      title: 'Herbal Wellness &\nImmunity Boosters',
      subtitle: 'Quality-focused formulations supported by third-party manufacturing partnerships and reliable supply.',
      image: getMediaUrl((settings as any)?.promoBanners?.productHeroSlide2 || (settings as any)?.promoBanners?.productWellness, '/promos/promo_wellness.jpg'),
      product: banners.nutraceuticals.product,
      theme: banners.nutraceuticals.theme || THEME_PALETTES.pink,
    },
  ], [banners, settings]);

  const dynamicPromoCards = useMemo(() => [
    {
      tag: banners.gynecology.badge,
      tagStyle: {
        ...banners.gynecology.theme.tagStyle,
        padding: '3px 8px',
        borderRadius: '6px',
        fontSize: '9.5px',
        fontWeight: 900,
      },
      bg: banners.gynecology.theme.bg,
      border: banners.gynecology.theme.border,
      title: banners.gynecology.title,
      image: banners.gynecology.image,
      alt: banners.gynecology.title,
      product: banners.gynecology.product,
      btnColor: banners.gynecology.theme.accentColor,
    },
    {
      tag: banners.nutraceuticals.badge,
      tagStyle: {
        ...banners.nutraceuticals.theme.tagStyle,
        padding: '3px 8px',
        borderRadius: '6px',
        fontSize: '10px',
        fontWeight: 900,
      },
      bg: banners.nutraceuticals.theme.bg,
      border: banners.nutraceuticals.theme.border,
      title: banners.nutraceuticals.title,
      image: banners.nutraceuticals.image,
      alt: banners.nutraceuticals.title,
      product: banners.nutraceuticals.product,
      btnColor: banners.nutraceuticals.theme.accentColor,
    },
  ], [banners]);

  const rackBgImg = getMediaUrl((settings as any)?.promoBanners?.warehouseRack, '/banners/stockist_warehouse_rack.jpg');
  const currentSlide = dynamicHeroSlides[activeBannerDot] || dynamicHeroSlides[0];

  const handleEnquireSlide = () => {
    if (currentSlide.product) {
      onEnquireProduct(currentSlide.product);
    } else {
      onOpenFranchise();
    }
  };

  const handleWhatsAppSlide = () => {
    const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
    const prod = currentSlide.product;
    const prodName = prod?.name || currentSlide.title.replace('\n', ' ');
    const waText = buildDirect1ClickWhatsAppMessage({
      productName: prodName,
      genericName: prod?.genericName || prod?.composition,
      dosageForm: prod?.dosageForm,
      packaging: prod?.packaging,
      mrp: prod?.mrp,
    });
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(waText)}`, '_blank');
  };

  const handleViewDetailsSlide = () => {
    if (currentSlide.product && onViewProduct) {
      onViewProduct(currentSlide.product);
    } else {
      onScrollToCatalog();
    }
  };

  const handleEnquireCard = (p: IProduct | null) => {
    if (p) {
      onEnquireProduct(p);
    } else {
      onOpenFranchise();
    }
  };

  return (
    <section className="zp-container" style={{ paddingTop: '24px' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
        gap: '20px',
        alignItems: 'stretch',
      }}>

        {/* LEFT LARGE HERO BANNER (Matched to Product Palette) */}
        <div
          className="zp-product-hero-slide-card"
          style={{
            background: currentSlide.theme?.bg || 'linear-gradient(135deg, #F8FAFC 0%, #EDE9FE 100%)',
            borderRadius: '24px',
            border: `1.5px solid ${currentSlide.theme?.border || 'var(--zp-primary-border)'}`,
            padding: 'clamp(20px, 4.5vw, 40px) clamp(16px, 4vw, 36px) clamp(20px, 4vw, 32px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            minHeight: 'clamp(300px, 45vw, 380px)',
            boxShadow: currentSlide.theme?.shadow || '0 8px 30px rgba(124, 58, 237, 0.06)',
            transition: 'background 0.4s ease, border-color 0.4s ease',
          }}
        >
          <div style={{ zIndex: 2, maxWidth: '380px', width: '100%', position: 'relative' }}>
            <span style={{
              fontSize: '11px',
              fontWeight: 900,
              color: currentSlide.theme?.accentColor || 'var(--zp-primary)',
              letterSpacing: '1.2px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              background: '#FFFFFF',
              padding: '4px 10px',
              borderRadius: '999px',
              marginBottom: '12px',
              border: `1px solid ${currentSlide.theme?.border || 'var(--zp-primary-border)'}`,
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            }}>
              <Sparkles size={12} color={currentSlide.theme?.accentColor || 'var(--zp-primary)'} />
              {currentSlide.badge}
            </span>

            <h2 style={{
              fontSize: 'clamp(28px, 3.4vw, 42px)',
              fontWeight: 900,
              color: 'var(--zp-text-dark)',
              lineHeight: 1.15,
              letterSpacing: '-0.8px',
              marginBottom: '10px',
              whiteSpace: 'pre-line',
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            }}>
              {currentSlide.title}
            </h2>

            <p style={{
              fontSize: '14.5px',
              color: '#475569',
              fontWeight: 600,
              lineHeight: 1.5,
              marginBottom: '26px',
            }}>
              {currentSlide.subtitle}
            </p>

            <div className="zp-product-hero-cta-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleEnquireSlide}
                className="zp-btn-primary"
                style={{
                  padding: '11px 22px',
                  borderRadius: '999px',
                  fontSize: '13px',
                  background: currentSlide.theme?.btnBg || undefined,
                  boxShadow: currentSlide.theme?.btnShadow || undefined,
                }}
              >
                <Send size={13} />
                <span>Wholesale Enquiry</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppSlide}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '11px 18px',
                  fontSize: '13px',
                  borderRadius: '999px',
                  border: '1.5px solid #22C55E',
                  color: '#15803D',
                  background: '#F0FDF4',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.15)',
                  transition: 'all 0.15s ease',
                }}
                title="1-Click WhatsApp Enquiry"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#16A34A">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
                <span>WhatsApp Enquiry</span>
              </button>

              <button
                type="button"
                onClick={handleViewDetailsSlide}
                className="zp-btn-pill-outline"
                style={{
                  padding: '11px 20px',
                  fontSize: '13px',
                  borderRadius: '999px',
                  borderColor: currentSlide.theme?.border || '#E2E8F0',
                  color: '#0F172A',
                  background: '#FFFFFF',
                  fontWeight: 700,
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
                }}
              >
                View Product Details
              </button>
            </div>
          </div>

          {/* Large Image on Right - Seamless Full-Height Studio Showcase */}
          <div className="zp-hero-image-stage">
            <div
              className="zp-hero-image-fade-overlay"
              style={{
                background: `linear-gradient(to right, ${currentSlide.theme?.bgFade || '#F0FDF4'} 0%, rgba(240, 253, 244, 0.45) 45%, transparent 100%)`,
              }}
            />
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              className="zp-hero-image"
            />
          </div>

          {/* Slider Dots */}
          <div style={{ display: 'flex', gap: '6px', marginTop: '20px', zIndex: 2 }}>
            {dynamicHeroSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveBannerDot(idx)}
                style={{
                  width: activeBannerDot === idx ? '24px' : '8px',
                  height: '8px',
                  borderRadius: '999px',
                  background: activeBannerDot === idx
                    ? (currentSlide.theme?.accentColor || 'var(--zp-primary)')
                    : '#CBD5E1',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  padding: 0,
                }}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* RIGHT SIDE: TOP BANNER + BOTTOM 2 CARDS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
          
          {/* Top Card: Stockists / Distribution Supply Chain */}
          <div style={{
            backgroundImage: `linear-gradient(90deg, rgba(245, 243, 255, 0.96) 0%, rgba(245, 243, 255, 0.88) 45%, rgba(245, 243, 255, 0.15) 75%, transparent 100%), url('${rackBgImg}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'right center',
            borderRadius: '20px',
            border: '1.5px solid var(--zp-primary-border)',
            padding: 'clamp(18px, 4vw, 26px) clamp(16px, 4vw, 28px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '190px',
            boxShadow: '0 4px 16px rgba(124, 58, 237, 0.05)',
          }}>
            <div style={{ zIndex: 2, maxWidth: '340px', width: '100%' }}>
              <span style={{
                fontSize: '11px',
                fontWeight: 900,
                color: 'var(--zp-primary)',
                display: 'inline-block',
                background: '#FFFFFF',
                padding: '3px 8px',
                borderRadius: '6px',
                marginBottom: '8px',
                border: '1px solid #E9D5FF',
                letterSpacing: '0.5px',
              }}>
                STOCKIST &amp; DISTRIBUTOR
              </span>
              <h3 style={{
                fontSize: '20px',
                fontWeight: 900,
                color: 'var(--zp-text-dark)',
                lineHeight: 1.25,
                marginBottom: '8px',
                letterSpacing: '-0.2px',
              }}>
                Become a Zeal Pharmacure Stockist
              </h3>
              <p style={{
                fontSize: '12.5px',
                color: '#475569',
                margin: '0 0 14px',
                lineHeight: 1.5,
                fontWeight: 500,
              }}>
                Partner with us to access our growing pharmaceutical product portfolio, reliable supply support and business development opportunities.
              </p>
              <button
                type="button"
                onClick={onOpenFranchise}
                className="zp-btn-emerald"
              >
                <Send size={12} />
                <span>Apply for Stockist / Distributor Partnership</span>
              </button>
            </div>
          </div>

          {/* Bottom Split 2 Cards (Calcizeal-D3 Sachet & Foot Cure Cream with Product-Matched Themes) */}
          <div className="zp-hero-promo-grid">
            {dynamicPromoCards.map((card, idx) => (
              <div
                key={idx}
                className="zp-hero-promo-card"
                style={{
                  background: card.bg,
                  border: `1.5px solid ${card.border}`,
                }}
              >
                <div className="zp-hero-promo-info" style={{ zIndex: 2, flex: 1, minWidth: 0, paddingRight: '4px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', height: '100%' }}>
                  <div style={{ width: '100%', minWidth: 0 }}>
                    <span
                      className="zp-hero-promo-tag"
                      style={{
                        display: 'inline-block',
                        marginBottom: '6px',
                        ...card.tagStyle,
                      }}
                    >
                      {card.tag}
                    </span>
                    <h4 style={{
                      fontSize: '13.5px',
                      fontWeight: 900,
                      color: 'var(--zp-text-dark)',
                      lineHeight: 1.25,
                      marginBottom: '10px',
                      letterSpacing: '-0.2px',
                      wordBreak: 'break-word',
                    }}>
                      {card.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    className="zp-hero-promo-btn"
                    onClick={() => handleEnquireCard(card.product)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: card.btnColor || 'var(--zp-primary)',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      padding: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    <span>Enquire Now</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
                <div className="zp-hero-promo-img-box" style={{
                  width: 'clamp(74px, 22vw, 94px)',
                  height: 'clamp(74px, 22vw, 94px)',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  background: '#FFFFFF',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                }}>
                  <img
                    src={card.image}
                    alt={card.alt}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px', imageRendering: '-webkit-optimize-contrast' }}
                  />
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
};
