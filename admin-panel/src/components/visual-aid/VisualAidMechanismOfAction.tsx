import React from 'react';
import { Microscope, FileText } from 'lucide-react';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidMechanismOfActionProps {
  config: IVisualAidConfig;
}

export const VisualAidMechanismOfAction: React.FC<VisualAidMechanismOfActionProps> = ({ config }) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.navy;

  // Render ONLY if verified custom content was provided by admin / medical director
  if (!config.customMoa && !config.customClinicalNotes) {
    return null;
  }

  return (
    <div style={{ marginBottom: '14px' }}>
      <div className="zp-va-section-header">
        <Microscope size={13} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Mechanism of Action &amp; Clinical Evidence</h3>
      </div>

      <div
        style={{
          background: theme.primaryLight,
          border: `1.5px solid ${theme.primaryBorder}`,
          borderRadius: '8px',
          padding: '10px 14px',
          fontSize: '9.5px',
          lineHeight: 1.55,
          color: '#1E293B',
        }}
      >
        {config.customMoa && (
          <div style={{ marginBottom: config.customClinicalNotes ? '8px' : '0' }}>
            <div style={{ fontSize: '8.5px', fontWeight: 800, textTransform: 'uppercase', color: theme.badgeText, marginBottom: '2px' }}>
              Pharmacodynamics &amp; Cellular Mechanism:
            </div>
            <p style={{ margin: 0, fontWeight: 600 }}>{config.customMoa}</p>
          </div>
        )}

        {config.customClinicalNotes && (
          <div>
            <div style={{ fontSize: '8.5px', fontWeight: 800, textTransform: 'uppercase', color: theme.badgeText, marginBottom: '2px' }}>
              Clinical Trial Reference &amp; Efficacy Highlights:
            </div>
            <p style={{ margin: 0, fontWeight: 600 }}>{config.customClinicalNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
};
