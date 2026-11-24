import React from 'react';
import { ShieldAlert, AlertOctagon, Info, HeartPulse } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidSafetyProps {
  product: IProduct;
  config: IVisualAidConfig;
}

export const VisualAidSafety: React.FC<VisualAidSafetyProps> = ({ product, config }) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.navy;

  const sideEffects = product.sideEffects || 'Generally well-tolerated. Transient mild gastrointestinal symptoms or localized sensitivity may occur in sensitive individuals.';
  const contraindications = product.contraindications || 'Known hypersensitivity to the active substance or excipients. Severe uncompensated hepatic or acute renal insufficiency.';
  const precautions = product.precautions || product.warnings || 'Exercise caution in patients with history of gastrointestinal ulceration or renal dysfunction. Regular monitoring advised during prolonged therapy.';
  const pregnancyNotice = product.pregnancyInfo || product.lactationInfo || 'Use during pregnancy or lactation only if potential benefit justifies potential risk. Physician consultation strictly mandatory.';

  return (
    <div style={{ marginBottom: '14px' }}>
      <div className="zp-va-section-header">
        <ShieldAlert size={13} style={{ color: '#DC2626' }} />
        <h3 className="zp-va-section-title">Clinical Safety Monograph &amp; Precautionary Warnings</h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
        {/* Contraindications */}
        <div className="zp-va-rx-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800, marginBottom: '2px', color: '#B91C1C' }}>
            <AlertOctagon size={11} />
            <span>Contraindications</span>
          </div>
          <p style={{ margin: 0, fontSize: '8.5px' }}>{contraindications}</p>
        </div>

        {/* Precautions */}
        <div className="zp-va-safety-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800, marginBottom: '2px', color: '#D97706' }}>
            <Info size={11} />
            <span>Clinical Precautions</span>
          </div>
          <p style={{ margin: 0, fontSize: '8.5px' }}>{precautions}</p>
        </div>
      </div>

      {/* Side Effects & Special Populations */}
      <div
        style={{
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '6px',
          padding: '8px 10px',
          fontSize: '8.5px',
          lineHeight: 1.45,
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
