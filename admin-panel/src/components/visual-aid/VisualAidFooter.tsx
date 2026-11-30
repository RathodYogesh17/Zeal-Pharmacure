import React from 'react';
import { Phone, Mail, Globe } from 'lucide-react';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidFooterProps {
  config: IVisualAidConfig;
  currentPage: number;
  totalPages: number;
}

export const VisualAidFooter: React.FC<VisualAidFooterProps> = ({
  config,
  currentPage,
  totalPages,
}) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;

  return (
    <div
      style={{
        borderTop: '1.5px solid #E2E8F0',
        paddingTop: '10px',
        paddingBottom: '2px',
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: '#334155',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'nowrap',
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            color: theme.primary,
            fontWeight: 900,
            fontSize: '11px',
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          ZEAL PHARMACURE PVT. LTD.
        </span>
        <span style={{ color: '#CBD5E1', fontSize: '11px' }}>•</span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '10px',
            fontWeight: 600,
            color: '#334155',
            whiteSpace: 'nowrap',
          }}
        >
          <Phone size={11} style={{ color: theme.accent }} /> +91 9909160190
        </span>
        <span style={{ color: '#CBD5E1', fontSize: '11px' }}>•</span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '10px',
            fontWeight: 600,
            color: '#334155',
            whiteSpace: 'nowrap',
          }}
        >
          <Mail size={11} style={{ color: theme.accent }} /> zealpharmacure@gmail.com
        </span>
        <span style={{ color: '#CBD5E1', fontSize: '11px' }}>•</span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '10px',
            fontWeight: 600,
            color: '#334155',
            whiteSpace: 'nowrap',
          }}
        >
          <Globe size={11} style={{ color: theme.accent }} /> www.zealpharmacure.com
        </span>
      </div>

      <div
        style={{
          color: theme.primary,
          fontWeight: 800,
          fontSize: '10px',
          letterSpacing: '0.04em',
          flexShrink: 0,
          whiteSpace: 'nowrap',
        }}
      >
        {totalPages === 1 ? 'OFFICIAL PRESCRIBING MONOGRAPH' : `PAGE ${currentPage} OF ${totalPages}`}
      </div>
    </div>
  );
};
