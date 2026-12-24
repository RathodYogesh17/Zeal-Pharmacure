import React from 'react';
import { CheckCircle2, Stethoscope } from 'lucide-react';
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
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;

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
    <div style={{ marginBottom: '12px' }}>
      <div className="zp-va-section-header">
        <Stethoscope size={15} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Approved Clinical Indications &amp; Therapeutic Scope</h3>
      </div>

      {/* 2-Column Grid of Indication Badges */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '8px',
        }}
      >
        {indications.map((ind, idx) => (
          <div
            key={idx}
            className="zp-va-indication-card"
            style={{
              borderLeft: `3.5px solid ${theme.accent}`,
              padding: '10px 14px',
              fontSize: '11px',
            }}
          >
            <CheckCircle2 size={13} style={{ color: theme.accent, flexShrink: 0 }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A' }}>{ind}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
