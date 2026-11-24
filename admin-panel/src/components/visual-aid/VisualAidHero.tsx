import React from 'react';
import { ShieldCheck, Award, Sparkles, Tag, CheckCircle } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';
import { galleryService } from '../../api/galleryService';

interface VisualAidHeroProps {
  product: IProduct;
  config: IVisualAidConfig;
  categoryName: string;
}

export const VisualAidHero: React.FC<VisualAidHeroProps> = ({
  product,
  config,
  categoryName,
}) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.navy;
  const primaryPackshot = galleryService.formatUrl(product.featuredImage) || '/images/default_product.png';
  const dosageText = String(product.dosageForm || 'Formulation');

  return (
    <div style={{ marginBottom: '14px' }}>
      {/* 1. TOP CORPORATE BRANDING STRIP */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1.5px solid #E2E8F0',
          paddingBottom: '8px',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              background: theme.primary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: '17px',
              letterSpacing: '-0.5px',
            }}
          >
            Z
          </div>
          <div>
            <div
              style={{
                fontSize: '13.5px',
                fontWeight: 900,
                color: theme.primary,
                letterSpacing: '0.04em',
                lineHeight: 1.1,
              }}
            >
              ZEAL PHARMACURE PVT. LTD.
            </div>
            <div style={{ fontSize: '7.5px', fontWeight: 700, color: '#64748B', letterSpacing: '0.06em' }}>
              WHO-GMP &amp; ISO 9001:2015 CERTIFIED PHARMACEUTICAL ENTERPRISE
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              background: '#F0FDF4',
              color: '#15803D',
              border: '1px solid #86EFAC',
              fontSize: '8px',
              fontWeight: 800,
              padding: '2.5px 7px',
              borderRadius: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <ShieldCheck size={10} />
            <span>WHO-GMP CERTIFIED</span>
          </span>
          <span
            style={{
              background: theme.badgeBg,
              color: theme.badgeText,
              border: `1px solid ${theme.primaryBorder}`,
              fontSize: '8px',
              fontWeight: 800,
              padding: '2.5px 7px',
              borderRadius: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <Award size={10} />
            <span>DCGI APPROVED</span>
          </span>
        </div>
      </div>

      {/* 2. PRODUCT IDENTITY BANNER */}
      <div
        style={{
          background: theme.headerBg,
          color: theme.headerText,
          borderRadius: '8px',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
        }}
      >
        <div>
          <div style={{ fontSize: '8.5px', fontWeight: 800, color: 'rgba(255,255,255,0.75)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {categoryName} • {product.therapeuticClass || 'Therapeutic Formulation'}
          </div>
          <h1
            style={{
              fontSize: '20px',
              fontWeight: 900,
              margin: '2px 0 0',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            {product.name}
          </h1>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.92)',
              marginTop: '2px',
            }}
          >
            {product.genericName || product.composition}
          </div>
        </div>

        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          <span
            style={{
              background: '#FFFFFF',
              color: theme.primary,
              fontSize: '9px',
              fontWeight: 900,
              padding: '2.5px 8px',
              borderRadius: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {dosageText}
          </span>
          {config.showMrp && product.mrp !== undefined && product.mrp !== null && Number(product.mrp) > 0 && (
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: 800,
                color: '#34D399',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
              }}
            >
              <Tag size={10} />
              <span>MRP ₹{Number(product.mrp).toLocaleString('en-IN')}</span>
            </span>
          )}
        </div>
      </div>

      {/* 3. HERO SHOWCASE STAGE: 2-COLUMN (3D PACKSHOT LEFT + CLINICAL HIGHLIGHTS RIGHT) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '240px 1fr',
          gap: '14px',
          alignItems: 'center',
          background: '#F8FAFC',
          border: '1.5px solid #E2E8F0',
          borderRadius: '10px',
          padding: '12px 14px',
        }}
      >
        {/* Left: Packshot Stage */}
        <div className="zp-va-packshot-pedestal" style={{ minHeight: '190px' }}>
          <img
            src={primaryPackshot}
            alt={product.name}
            className="zp-va-packshot-img"
            style={{ maxHeight: '180px' }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/images/default_product.png';
            }}
          />
        </div>

        {/* Right: Key Formulation Specs & Clinical Value */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '9px 12px',
            }}
          >
            <div style={{ fontSize: '8.5px', fontWeight: 800, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.04em', marginBottom: '3px' }}>
              Active Pharmaceutical Salt
            </div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A', lineHeight: 1.4 }}>
              {product.composition}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '6px 10px' }}>
              <div style={{ fontSize: '7.5px', fontWeight: 700, color: '#64748B' }}>PACKAGING</div>
              <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#1E293B' }}>{product.packaging}</div>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '6px 10px' }}>
              <div style={{ fontSize: '7.5px', fontWeight: 700, color: '#64748B' }}>PRESCRIPTION</div>
              <div style={{ fontSize: '9.5px', fontWeight: 800, color: product.prescriptionType?.includes('Schedule H') ? '#DC2626' : '#2563EB' }}>
                {product.prescriptionType || 'Rx Only'}
              </div>
            </div>
          </div>

          {/* Value Bullet Points */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '2px' }}>
            {[
              'WHO-GMP certified quality with verified dissolution bioavailability.',
              'Moisture-barrier Alu-Alu / Blister foil for tropical climate stability.',
              'Protected monopoly territory franchise for registered stockists.',
            ].map((bullet, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '8.5px', color: '#334155' }}>
                <CheckCircle size={10} style={{ color: '#059669', flexShrink: 0 }} />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
