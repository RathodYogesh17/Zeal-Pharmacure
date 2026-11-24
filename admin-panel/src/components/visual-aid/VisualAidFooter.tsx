import React from 'react';
import { Phone, Mail, Globe, MapPin } from 'lucide-react';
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
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.navy;

  return (
    <div
      style={{
        borderTop: '1px solid #CBD5E1',
        paddingTop: '8px',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '7.5px',
          color: '#475569',
          marginBottom: '4px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <strong style={{ color: theme.primary, fontWeight: 800 }}>ZEAL PHARMACURE PVT. LTD.</strong>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <Phone size={8} /> +91 9909160190
          </span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <Mail size={8} /> zealpharmacure@gmail.com
          </span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <Globe size={8} /> www.zealpharmacure.com
          </span>
        </div>

        <div style={{ fontWeight: 800, color: theme.primary }}>
          PAGE {currentPage} OF {totalPages}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '6.8px',
          color: '#94A3B8',
        }}
      >
        <div>
          Reg. Office: 7015 - A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam, Surat-395010 (Gujarat, India)
        </div>
        <div>
          Official HCP Detailing Monograph • For Medical Professionals Only
        </div>
      </div>
    </div>
  );
};
