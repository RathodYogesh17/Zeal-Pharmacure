import React from 'react';
import { Clock, Pill, AlertTriangle } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidDosageProps {
  product: IProduct;
  config: IVisualAidConfig;
}

export const VisualAidDosage: React.FC<VisualAidDosageProps> = ({ product, config }) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.navy;

  const dosageInstruction = product.howToUse?.trim()
    ? product.howToUse.trim()
    : 'Dosage strictly as directed by the Registered Medical Practitioner (RMP). Swallow whole with water; do not crush or chew.';

  return (
    <div style={{ marginBottom: '14px' }}>
      <div className="zp-va-section-header">
        <Clock size={13} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Dosage &amp; Recommended Administration</h3>
      </div>

      <div
        style={{
          background: '#FFFFFF',
          border: '1.5px solid #E2E8F0',
          borderRadius: '8px',
          padding: '10px 14px',
          display: 'grid',
          gridTemplateColumns: '1fr 140px',
          gap: '12px',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: '8.5px', fontWeight: 800, textTransform: 'uppercase', color: '#64748B', marginBottom: '3px' }}>
            Physician Prescribing Guideline:
          </div>
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#0F172A', lineHeight: 1.45 }}>
            {dosageInstruction}
          </div>
        </div>

        {/* Administration Infographic Strip */}
        <div
          style={{
            background: theme.primaryLight,
            border: `1px solid ${theme.primaryBorder}`,
            borderRadius: '6px',
            padding: '8px',
            textAlign: 'center',
          }}
        >
          <Pill size={14} style={{ color: theme.accent, margin: '0 auto 3px auto' }} />
          <div style={{ fontSize: '7.5px', fontWeight: 800, textTransform: 'uppercase', color: theme.badgeText }}>
            Standard Regimen
          </div>
          <div style={{ fontSize: '9px', fontWeight: 800, color: theme.primary }}>
            {product.dosageForm?.toString().toUpperCase() || 'ORAL SOLID'}
          </div>
        </div>
      </div>
    </div>
  );
};
