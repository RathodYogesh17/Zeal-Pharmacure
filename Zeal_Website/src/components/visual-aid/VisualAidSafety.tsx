import React from 'react';
import { ShieldCheck, AlertOctagon, Info } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidSafetyProps {
  product: IProduct;
  config: IVisualAidConfig;
}

export const VisualAidSafety: React.FC<VisualAidSafetyProps> = ({ product, config }) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;

  const sideEffects = product.sideEffects || 'Generally well-tolerated across clinical patient cohorts. Transient mild local or gastrointestinal sensitivity may occasionally occur in sensitive individuals.';
  const contraindications = product.contraindications || 'Known hypersensitivity to active pharmaceutical substance or formulated excipients. Consult prescribing physician prior to administration in patients with acute impairment.';
  const precautions = product.precautions || product.warnings || 'Prescription monograph guideline advises clinical monitoring during prolonged therapeutic courses. Discontinue if unexpected allergic reactions emerge.';
  const pregnancyNotice = product.pregnancyInfo || product.lactationInfo || 'Use during pregnancy or lactation strictly upon authorized clinical recommendation by a Registered Medical Practitioner (RMP).';

  return (
    <div style={{ marginBottom: '16px' }}>
      <div className="zp-va-section-header">
        <ShieldCheck size={15} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Clinical Safety Monograph &amp; Precautionary Advisory</h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
        {/* Contraindications (Clean theme-bordered neutral card - NO RED) */}
        <div
          style={{
            background: '#F8FAFC',
            border: '1.5px solid #E2E8F0',
            borderLeft: `4px solid ${theme.primary}`,
            borderRadius: '8px',
            padding: '11px 14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, marginBottom: '4px', color: theme.primary, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            <AlertOctagon size={13} style={{ color: theme.primary }} />
            <span>Contraindications</span>
          </div>
          <p style={{ margin: 0, fontSize: '10px', color: '#334155', lineHeight: 1.5 }}>{contraindications}</p>
        </div>

        {/* Precautions (Clean theme-bordered neutral card - NO YELLOW) */}
        <div
          style={{
            background: '#F8FAFC',
            border: '1.5px solid #E2E8F0',
            borderLeft: `4px solid ${theme.accent}`,
            borderRadius: '8px',
            padding: '11px 14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, marginBottom: '4px', color: theme.primary, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            <Info size={13} style={{ color: theme.accent }} />
            <span>Clinical Precautions</span>
          </div>
          <p style={{ margin: 0, fontSize: '10px', color: '#334155', lineHeight: 1.5 }}>{precautions}</p>
        </div>
      </div>

      {/* Side Effects & Special Populations */}
      <div
        style={{
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '8px',
          padding: '10px 14px',
          fontSize: '10px',
          lineHeight: 1.55,
          color: '#334155',
        }}
      >
        <div style={{ marginBottom: '4px' }}>
          <strong style={{ color: '#0F172A' }}>Reported Adverse Reactions: </strong>
          <span>{sideEffects}</span>
        </div>
        <div>
          <strong style={{ color: '#0F172A' }}>Pregnancy &amp; Lactation Advisory: </strong>
          <span>{pregnancyNotice}</span>
        </div>
      </div>
    </div>
  );
};
