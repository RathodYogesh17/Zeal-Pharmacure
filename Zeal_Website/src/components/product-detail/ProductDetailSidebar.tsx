import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getMediaUrl } from '../../utils/mediaUtils';
import type { IProduct } from '../../types';

interface ProductShowcaseCardProps {
  slug: string;
  badge: string;
  title: string;
  dosagePackaging: string;
  image: string;
  fallbackImage: string;
  theme: {
    bg: string;
    border: string;
    badgeBorder: string;
    badgeColor: string;
    accentColor: string;
    cardShadow: string;
    cardHoverShadow: string;
    bottomStripBg: string;
    btnBg: string;
    btnHoverBg: string;
  };
}

const ProductShowcaseCard: React.FC<ProductShowcaseCardProps> = ({
  slug,
  badge,
  title,
  dosagePackaging,
  image,
  fallbackImage,
  theme,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const productUrl = `/products/${slug}`;

  return (
    <Link
      to={productUrl}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'block',
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        height: '260px',
        background: theme.bg,
        border: `1.5px solid ${theme.border}`,
        boxShadow: isHovered ? theme.cardHoverShadow : theme.cardShadow,
        transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
        textDecoration: 'none',
      }}
      title={`Open ${title} Product Details`}
    >
      {/* 1. TOP FLOATING BADGE */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            background: 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(8px)',
            border: `1px solid ${theme.badgeBorder}`,
            color: theme.badgeColor,
            fontSize: '9.5px',
            fontWeight: 900,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            padding: '3px 10px',
            borderRadius: '999px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
            fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
          }}
        >
          <Sparkles size={10} color={theme.accentColor} />
          <span>{badge}</span>
        </span>
      </div>

      {/* 2. FULL PRODUCT IMAGE PRESENTATION (Permanent Clean View) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px 42px',
        }}
      >
        <img
          src={image}
          alt={title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transform: isHovered ? 'scale(1.05)' : 'scale(1)',
            transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            filter: 'drop-shadow(0 10px 20px rgba(0, 0, 0, 0.08))',
          }}
          onError={(e) => {
            e.currentTarget.src = fallbackImage;
          }}
        />
      </div>

      {/* 3. SLEEK BOTTOM TITLE STRIP & DIRECT "VIEW PRODUCT" BUTTON */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 2,
          background: theme.bottomStripBg,
          padding: '32px 14px 12px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ minWidth: 0, flex: 1, paddingRight: '8px' }}>
          <h4
            style={{
              fontSize: '13px',
              fontWeight: 900,
              color: '#FFFFFF',
              margin: 0,
              lineHeight: 1.25,
              letterSpacing: '-0.2px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            }}
          >
            {title}
          </h4>
          <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.85)', fontWeight: 600 }}>
            {dosagePackaging}
          </span>
        </div>

        {/* "VIEW PRODUCT" LINK BUTTON (Takes directly to product page) */}
        <span
          style={{
            fontSize: '10.5px',
            color: '#FFFFFF',
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            background: isHovered ? theme.btnHoverBg : theme.btnBg,
            padding: '4px 10px',
            borderRadius: '999px',
            flexShrink: 0,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            transition: 'all 0.2s ease',
            fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
          }}
        >
          <span>View Product</span>
          <ArrowRight
            size={11}
            style={{
              transform: isHovered ? 'translateX(2px)' : 'translateX(0)',
              transition: 'transform 0.2s ease',
            }}
          />
        </span>
      </div>
    </Link>
  );
};

interface ProductDetailSidebarProps {
  currentProduct: IProduct;
  relatedProducts: IProduct[];
  categoryName: string;
  onOpenFranchise: () => void;
}

export const ProductDetailSidebar: React.FC<ProductDetailSidebarProps> = ({
  currentProduct,
  relatedProducts,
}) => {
  // Get up to 4 products for the 2-column mini grid
  const miniGridProducts = relatedProducts.length > 0 ? relatedProducts.slice(0, 4) : [currentProduct];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* 1. TOP SHOWCASE CARD: ZEAL'S FOOT CURE 75 GM CREAM */}
      <ProductShowcaseCard
        slug="zeals-foot-cure-75-gm-cream"
        badge="Dermatology & Skin Care"
        title="ZEAL'S FOOT CURE 75 GM CREAM"
        dosagePackaging="Cream • 8*75 GM Tube"
        image="/promos/promo_foot_cure.webp"
        fallbackImage="https://res.cloudinary.com/dll2ppcmu/image/upload/v1793946518/zeal-pharma/products/yfnk69mxxhzuxr8hi75v.png"
        theme={{
          bg: 'linear-gradient(135deg, #FAF5FF 0%, #F5D0FE 50%, #EDE9FE 100%)',
          border: '#E9D5FF',
          badgeBorder: '#D8B4FE',
          badgeColor: '#7E22CE',
          accentColor: '#7E22CE',
          cardShadow: '0 8px 24px rgba(168, 85, 247, 0.12)',
          cardHoverShadow: '0 12px 32px rgba(168, 85, 247, 0.24)',
          bottomStripBg: 'linear-gradient(to top, rgba(74, 4, 78, 0.90) 0%, rgba(74, 4, 78, 0.55) 65%, transparent 100%)',
          btnBg: 'rgba(255, 255, 255, 0.22)',
          btnHoverBg: '#7E22CE',
        }}
      />

      {/* 2. "MORE TO LOVE" 2-COLUMN MINI PRODUCTS GRID */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '20px',
          border: '1.5px solid #E2E8F0',
          padding: '20px',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              More to Love
            </h4>
            <span
              style={{
                background: '#FDF2F8',
                color: '#BE185D',
                fontSize: '10px',
                fontWeight: 800,
                padding: '2px 6px',
                borderRadius: '6px',
              }}
            >
              Recommended
            </span>
          </div>
          <Link
            to="/products"
            style={{ fontSize: '11.5px', color: 'var(--zp-primary)', fontWeight: 700, textDecoration: 'none' }}
          >
            View all
          </Link>
        </div>

        {/* 2-Column Mini Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '10px',
          }}
        >
          {miniGridProducts.map((item) => (
            <Link
              key={item._id}
              to={`/products/${item.slug || item._id}`}
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                textDecoration: 'none',
                position: 'relative',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--zp-primary-light)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '6px',
                  left: '6px',
                  background: '#10B981',
                  color: '#FFFFFF',
                  fontSize: '8.5px',
                  fontWeight: 800,
                  padding: '1px 5px',
                  borderRadius: '4px',
                }}
              >
                GMP
              </div>

              <div
                style={{
                  width: '100%',
                  height: '75px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '8px 0 6px 0',
                }}
              >
                {item.featuredImage ? (
                  <img
                    src={getMediaUrl(item.featuredImage)}
                    alt={item.name}
                    style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', imageRendering: '-webkit-optimize-contrast' }}
                  />
                ) : (
                  <div style={{ fontSize: '24px' }}>💊</div>
                )}
              </div>

              <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.dosageForm || 'Formulation'}
              </span>

              <strong
                style={{
                  fontSize: '11.5px',
                  color: '#0F172A',
                  lineHeight: 1.25,
                  marginTop: '2px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  height: '28px',
                }}
              >
                {item.name}
              </strong>

              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  color: 'var(--zp-primary)',
                  marginTop: '6px',
                }}
              >
                View Dossier →
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 3. BOTTOM SHOWCASE CARD: CALCIZEAL-D3 60K SACHET */}
      <ProductShowcaseCard
        slug="calcizeal-d3-60k-sachet"
        badge="Vitamins &amp; Supplements"
        title="CALCIZEAL-D3 60K SACHET"
        dosagePackaging="Sachet • 10*1 GM Sachet"
        image="/promos/promo_calcizeal_d3.webp"
        fallbackImage="https://res.cloudinary.com/dll2ppcmu/image/upload/v1793946526/zeal-pharma/products/hvy3lltvqq8bo4frvpbd.png"
        theme={{
          bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 50%, #FDE68A 100%)',
          border: '#FCD34D',
          badgeBorder: '#FCD34D',
          badgeColor: '#92400E',
          accentColor: '#B45309',
          cardShadow: '0 8px 24px rgba(245, 158, 11, 0.12)',
          cardHoverShadow: '0 12px 32px rgba(245, 158, 11, 0.24)',
          bottomStripBg: 'linear-gradient(to top, rgba(69, 26, 3, 0.90) 0%, rgba(69, 26, 3, 0.55) 65%, transparent 100%)',
          btnBg: 'rgba(255, 255, 255, 0.22)',
          btnHoverBg: '#D97706',
        }}
      />
    </div>
  );
};
