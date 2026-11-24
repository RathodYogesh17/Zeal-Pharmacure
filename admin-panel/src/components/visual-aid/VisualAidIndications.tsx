import React from 'react';
import { Activity, CheckCircle2, Stethoscope, AlertCircle } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidIndicationsProps {
  product: IProduct;
  config: IVisualAidConfig;
}

export const VisualAidIndications: React.FC<VisualAidIndicationsProps> = ({
  product,
  config,
}) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.navy;

  // Extract indication titles from populated Indication documents or indicationTags
  const rawIndications: string[] = [];

  if (Array.isArray(product.indications)) {
    product.indications.forEach((ind) => {
      if (typeof ind === 'object' && ind?.name) {
        rawIndications.push(ind.name);
      } else if (typeof ind === 'string' && ind.trim()) {
        rawIndications.push(ind.trim());
      }
    });
  }

  if (Array.isArray(product.indicationTags)) {
    product.indicationTags.forEach((tag) => {
      if (tag && !rawIndications.includes(tag)) {
        rawIndications.push(tag);
      }
    });
  }

  const indications = rawIndications.length > 0
    ? rawIndications
    : [product.therapeuticClass || 'Clinical Therapeutic Indications as Directed by Physician'];

  return (
    <div style={{ marginBottom: '14px' }}>
      <div className="zp-va-section-header">
        <Stethoscope size={13} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Approved Clinical Indications &amp; Therapeutic Scope</h3>
      </div>

      {/* Description / Medical Overview */}
      {(product.shortDescription || product.description) && (
        <div
          style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderLeft: `3.5px solid ${theme.primary}`,
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '9.5px',
            lineHeight: 1.5,
            color: '#334155',
            marginBottom: '10px',
          }}
        >
          <strong style={{ color: '#0F172A' }}>Clinical Pharmacology: </strong>
          {product.shortDescription || product.description}
        </div>
      )}

      {/* 2-Column Grid of Indication Badges */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '6px',
        }}
      >
        {indications.map((ind, idx) => (
          <div
            key={idx}
            className="zp-va-indication-card"
            style={{
              borderLeft: `3px solid ${theme.accent}`,
            }}
          >
            <CheckCircle2 size={12} style={{ color: '#059669', flexShrink: 0 }} />
            <span style={{ fontSize: '9px', fontWeight: 700, color: '#0F172A' }}>{ind}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
