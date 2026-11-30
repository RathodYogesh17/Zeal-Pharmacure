import React from 'react';
import { Clock, Pill } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidDosageProps {
  product: IProduct;
  config: IVisualAidConfig;
}

export const VisualAidDosage: React.FC<VisualAidDosageProps> = ({ product, config }) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;

  const getDosageInstruction = () => {
    if (product.howToUse?.trim()) {
      return product.howToUse.trim();
    }
    const formLower = String(product.dosageForm || '').toLowerCase();
    if (
      formLower.includes('cream') ||
      formLower.includes('ointment') ||
      formLower.includes('gel') ||
      formLower.includes('lotion') ||
      formLower.includes('topical') ||
      formLower.includes('serum')
    ) {
      return 'Apply a thin layer gently to the affected area as directed by the Physician or Registered Medical Practitioner (RMP). For external topical application only. Ensure the target skin area is thoroughly cleansed and dried prior to application.';
    }
    if (
      formLower.includes('syrup') ||
      formLower.includes('suspension') ||
      formLower.includes('liquid') ||
      formLower.includes('drop') ||
      formLower.includes('oral solution')
    ) {
      return 'Dosage and duration strictly as directed by the Registered Medical Practitioner (RMP). Shake well before each use. Measure precisely using the graduated measuring cap or dropper provided.';
    }
    if (formLower.includes('injection') || formLower.includes('injectable')) {
      return 'For Intravenous (IV) or Intramuscular (IM) administration only under the direct clinical supervision of a qualified medical practitioner. Inspect vial for particulate clarity before use.';
    }
    if (formLower.includes('sachet') || formLower.includes('powder')) {
      return 'Dissolve the complete contents of the sachet in half a glass of drinking water or milk, or as advised by the Physician. Stir thoroughly and consume immediately after preparation.';
    }
    if (formLower.includes('inhaler') || formLower.includes('respule')) {
      return 'Inhale as directed by the Physician using the designated delivery inhaler or nebulizer device. Rinse mouth thoroughly with water after inhalation.';
    }
    if (formLower.includes('tablet') || formLower.includes('capsule') || formLower.includes('softgel')) {
      return 'Dosage strictly as prescribed by the Registered Medical Practitioner (RMP). Swallow whole with water; do not crush, split, or chew unless specifically advised by the physician.';
    }
    return 'Dosage, frequency, and duration of therapy strictly as directed by the Registered Medical Practitioner (RMP).';
  };

  const dosageInstruction = getDosageInstruction();

  return (
    <div style={{ marginBottom: '16px' }}>
      <div className="zp-va-section-header">
        <Clock size={15} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Dosage &amp; Recommended Administration</h3>
      </div>

      <div
        style={{
          background: '#FFFFFF',
          border: '1.5px solid #E2E8F0',
          borderRadius: '8px',
          padding: '12px 16px',
          display: 'grid',
          gridTemplateColumns: '1fr 150px',
          gap: '14px',
          alignItems: 'center',
          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
        }}
      >
        <div>
          <div style={{ fontSize: '8.5px', fontWeight: 800, textTransform: 'uppercase', color: '#64748B', marginBottom: '4px', letterSpacing: '0.04em' }}>
            Physician Prescribing Guideline:
          </div>
          <div style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A', lineHeight: 1.55 }}>
            {dosageInstruction}
          </div>
        </div>

        {/* Administration Infographic Strip */}
        <div
          style={{
            background: theme.primaryLight,
            border: `1px solid ${theme.primaryBorder}`,
            borderRadius: '8px',
            padding: '10px 8px',
            textAlign: 'center',
          }}
        >
          <Pill size={16} style={{ color: theme.accent, margin: '0 auto 3px auto' }} />
          <div style={{ fontSize: '7.8px', fontWeight: 800, textTransform: 'uppercase', color: theme.badgeText, letterSpacing: '0.04em' }}>
            Standard Regimen
          </div>
          <div style={{ fontSize: '11px', fontWeight: 900, color: theme.primary, textTransform: 'uppercase', marginTop: '2px' }}>
            {product.dosageForm?.toString() || 'DOSAGE FORM'}
          </div>
        </div>
      </div>
    </div>
  );
};
