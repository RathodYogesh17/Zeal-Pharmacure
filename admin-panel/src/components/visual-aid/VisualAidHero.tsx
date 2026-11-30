import React from 'react';
import { ShieldCheck, Award, Tag, CheckCircle } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';
import { galleryService } from '../../api/galleryService';

export interface VisualAidHeaderProps {
  product: IProduct;
  config: IVisualAidConfig;
  categoryName: string;
  showBanner?: boolean;
}

/**
 * Corporate Branding Strip: Real Logo, Company Title, Slogan, and Accreditations.
 * Shown uniformly at the top of every single page of the dossier (Page 1, Page 2, etc.)
 * Strictly corporate identity — NO product name inside this strip.
 */
export const VisualAidCorporateHeader: React.FC<{
  config: IVisualAidConfig;
}> = ({ config }) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1.5px solid #E2E8F0',
        paddingBottom: '9px',
        marginBottom: '12px',
      }}
    >
      {/* Left: Real Logo + ZEAL PHARMACURE + Slogan */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '9px',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px',
            boxShadow: '0 2px 5px rgba(15, 23, 42, 0.05)',
            flexShrink: 0,
          }}
        >
          <img
            src="/images/zeal-logo.png"
            alt="Zeal Pharmacure"
            crossOrigin="anonymous"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/images/logo.png';
            }}
          />
        </div>
        <div>
          <div
            style={{
              fontSize: '15px',
              fontWeight: 900,
              color: theme.primary,
              letterSpacing: '0.02em',
              lineHeight: '1.2',
              fontFamily: 'Roboto, Outfit, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            }}
          >
            ZEAL PHARMACURE PVT. LTD.
          </div>
          <div
            style={{
              fontSize: '9.5px',
              fontWeight: 700,
              color: '#475569',
              letterSpacing: '0.02em',
              marginTop: '2px',
              lineHeight: '1.2',
            }}
          >
            Better Health, Brighter Tomorrow
          </div>
        </div>
      </div>

      {/* Right: Accreditations (Theme Palette - NO RED/YELLOW/GREEN) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span
          style={{
            background: theme.primaryLight,
            color: theme.primary,
            border: `1px solid ${theme.primaryBorder}`,
            fontSize: '9.5px',
            fontWeight: 800,
            padding: '4px 9px',
            borderRadius: '5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            letterSpacing: '0.01em',
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }}
        >
          <ShieldCheck size={11} style={{ color: theme.primary, flexShrink: 0 }} />
          <span style={{ lineHeight: 1 }}>WHO-GMP CERTIFIED</span>
        </span>
        <span
          style={{
            background: theme.primaryLight,
            color: theme.primary,
            border: `1px solid ${theme.primaryBorder}`,
            fontSize: '9.5px',
            fontWeight: 800,
            padding: '4px 9px',
            borderRadius: '5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            letterSpacing: '0.01em',
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }}
        >
          <Award size={11} style={{ color: theme.primary, flexShrink: 0 }} />
          <span style={{ lineHeight: 1 }}>DCGI APPROVED</span>
        </span>
      </div>
    </div>
  );
};

/**
 * Grand Product Identity Banner: Bold colored hero banner shown EXCLUSIVELY on Page 1.
 */
export const VisualAidProductBanner: React.FC<VisualAidHeaderProps> = ({
  product,
  config,
  categoryName,
}) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;
  const dosageText = String(product.dosageForm || 'Formulation');

  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.accent} 100%)`,
        color: '#FFFFFF',
        borderRadius: '8px',
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      }}
    >
      {/* Left: Category, Product Name, Active Formula */}
      <div style={{ minWidth: 0, flex: 1, paddingRight: '16px' }}>
        <div
          style={{
            fontSize: '9px',
            fontWeight: 800,
            color: 'rgba(255, 255, 255, 0.88)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span>{categoryName}</span>
          <span style={{ opacity: 0.6 }}>•</span>
          <span>{product.therapeuticClass || 'Therapeutic Formulation'}</span>
        </div>

        <h1
          style={{
            fontSize: '22px',
            fontWeight: 900,
            color: '#FFFFFF',
            margin: '0 0 4px 0',
            letterSpacing: '-0.015em',
            lineHeight: 1.18,
            fontFamily: 'Roboto, Outfit, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            textShadow: '0 1px 3px rgba(0, 0, 0, 0.18)',
          }}
        >
          {product.name}
        </h1>

        <div
          style={{
            fontSize: '11px',
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.96)',
            lineHeight: 1.4,
            letterSpacing: '0.01em',
          }}
        >
          <span style={{ opacity: 0.85, fontWeight: 700, fontSize: '9px', textTransform: 'uppercase', marginRight: '6px' }}>
            Formula:
          </span>
          {product.genericName || product.composition}
        </div>
      </div>

      {/* Right: Uniform Badges (Matching minWidth, border-radius, vertical stack) */}
      <div
        style={{
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: '6px',
          flexShrink: 0,
          paddingLeft: '12px',
        }}
      >
        {/* Dosage Form Chip */}
        <div
          style={{
            background: '#FFFFFF',
            color: theme.primary,
            fontSize: '11px',
            fontWeight: 900,
            padding: '5px 14px',
            borderRadius: '6px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)',
            minWidth: '82px',
            textAlign: 'center',
            lineHeight: '1.2',
            whiteSpace: 'nowrap',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span>{dosageText}</span>
        </div>

        {/* MRP Tag Chip */}
        {config.showMrp && product.mrp !== undefined && product.mrp !== null && Number(product.mrp) > 0 && (
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.45)',
              color: '#FFFFFF',
              fontSize: '10.5px',
              fontWeight: 800,
              padding: '4px 12px',
              borderRadius: '6px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              minWidth: '82px',
              textAlign: 'center',
              lineHeight: '1.2',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
            }}
          >
            <Tag size={10} style={{ color: '#FFFFFF', opacity: 0.95, flexShrink: 0 }} />
            <span>MRP ₹{Number(product.mrp).toLocaleString('en-IN')}</span>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Master Header wrapper: renders identical Corporate Header, and conditionally Product Banner (Page 1 only).
 */
export const VisualAidMasterHeader: React.FC<VisualAidHeaderProps> = ({
  product,
  config,
  categoryName,
  showBanner = true,
}) => {
  return (
    <div style={{ marginBottom: showBanner ? '14px' : '8px' }}>
      <VisualAidCorporateHeader config={config} />
      {showBanner && (
        <VisualAidProductBanner
          product={product}
          config={config}
          categoryName={categoryName}
        />
      )}
    </div>
  );
};

export const VisualAidHeroShowcase: React.FC<{
  product: IProduct;
  config: IVisualAidConfig;
  primaryPackshot: string;
}> = ({ product, config, primaryPackshot }) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '240px 1fr',
        gap: '14px',
        alignItems: 'center',
        background: '#F8FAFC',
        border: '1.5px solid #E2E8F0',
        borderRadius: '10px',
        padding: '13px 15px',
        marginBottom: '14px',
      }}
    >
      {/* Left: Packshot Stage */}
      <div className="zp-va-packshot-pedestal" style={{ minHeight: '210px', padding: '12px' }}>
        <img
          src={primaryPackshot}
          alt={product.name}
          crossOrigin="anonymous"
          className="zp-va-packshot-img"
          style={{ maxHeight: '200px' }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/images/default_product.png';
          }}
        />
      </div>

      {/* Right: Key Formulation Profile & Differentiation */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
        {/* Clinical Rationale / Overview Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '9px 12px',
          }}
        >
          <div style={{ fontSize: '8px', fontWeight: 800, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.05em', marginBottom: '3px' }}>
            Therapeutic Rationale &amp; Clinical Focus
          </div>
          <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#1E293B', lineHeight: 1.5 }}>
            {product.shortDescription || product.description || 'Precision-formulated pharmaceutical dosage form engineered for verified dissolution bioavailability, high therapeutic index, and exceptional patient tolerability.'}
          </div>
        </div>

        {/* Packaging & Schedule Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '7px', padding: '6px 11px' }}>
            <div style={{ fontSize: '7.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Packaging Unit</div>
            <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1E293B' }}>{product.packaging || 'Standard Unit'}</div>
          </div>
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '7px', padding: '6px 11px' }}>
            <div style={{ fontSize: '7.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Prescription Category</div>
            <div style={{ fontSize: '10.5px', fontWeight: 800, color: theme.primary }}>
              {product.prescriptionType || 'Schedule H (Rx Only)'}
            </div>
          </div>
        </div>

        {/* Key Quality Assurances (Theme-styled icons, NO GREEN) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '2px' }}>
          {[
            'WHO-GMP compliant manufacturing with validated batch consistency.',
            'Barrier-protected packaging engineered for tropical stability.',
            'Exclusive stockist distribution rights with zero territory overlap.',
          ].map((bullet, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '9.5px', color: '#334155' }}>
              <CheckCircle size={11} style={{ color: theme.accent, flexShrink: 0 }} />
              <span>{bullet}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const VisualAidHero: React.FC<VisualAidHeaderProps> = ({
  product,
  config,
  categoryName,
}) => {
  const primaryPackshot = galleryService.formatUrl(product.featuredImage) || '/images/default_product.png';

  return (
    <>
      <VisualAidMasterHeader product={product} config={config} categoryName={categoryName} showBanner={true} />
      <VisualAidHeroShowcase product={product} config={config} primaryPackshot={primaryPackshot} />
    </>
  );
};
