import React from 'react';
import { AlertTriangle, Thermometer } from 'lucide-react';
import type { IProduct } from '../../types';

interface VisualAidRegulatoryProps {
  product: IProduct;
}

export const VisualAidRegulatory: React.FC<VisualAidRegulatoryProps> = ({ product }) => {
  const storageText = product.storage || 'Store below 25°C in a dry, cool and dark place. Protect from direct heat, moisture and sunlight. Keep out of reach of children.';
  const rxRaw = String(product.prescriptionType || '').toLowerCase();
  const isPrescription = !rxRaw || rxRaw.includes('rx') || rxRaw.includes('schedule');

  return (
    <div style={{ marginBottom: '8px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '10px' }}>
        {/* Statutory Dispensing / Prescription Warning */}
        <div
          style={{
            border: '1.5px solid #CBD5E1',
            borderLeft: '4px solid #475569',
            borderRadius: '8px',
            padding: '9px 13px',
            background: '#F8FAFC',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1E293B', fontWeight: 800, fontSize: '9.5px', textTransform: 'uppercase', marginBottom: '3px', letterSpacing: '0.04em' }}>
            <AlertTriangle size={13} style={{ color: '#475569' }} />
            <span>{isPrescription ? 'Schedule H Prescription Warning' : 'Dispensing & Usage Notice'}</span>
          </div>
          <p style={{ margin: 0, fontSize: '9.5px', lineHeight: 1.45, color: '#475569', fontWeight: 600 }}>
            {isPrescription
              ? 'WARNING: To be sold by retail on the prescription of a Registered Medical Practitioner (RMP) only. Not for self-administration.'
              : 'Use strictly as directed on the product packaging or as advised by a qualified healthcare professional.'}
          </p>
        </div>

        {/* Storage Directives */}
        <div
          style={{
            border: '1.5px solid #CBD5E1',
            borderLeft: '4px solid #94A3B8',
            borderRadius: '8px',
            padding: '9px 13px',
            background: '#F8FAFC',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1E293B', fontWeight: 800, fontSize: '9.5px', textTransform: 'uppercase', marginBottom: '3px', letterSpacing: '0.04em' }}>
            <Thermometer size={13} style={{ color: '#64748B' }} />
            <span>Storage &amp; Handling</span>
          </div>
          <p style={{ margin: 0, fontSize: '9.5px', lineHeight: 1.45, color: '#475569' }}>
            {storageText}
          </p>
        </div>
      </div>
    </div>
  );
};
