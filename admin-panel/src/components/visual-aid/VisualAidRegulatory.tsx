import React from 'react';
import { AlertTriangle, Thermometer, ShieldCheck } from 'lucide-react';
import type { IProduct } from '../../types';

interface VisualAidRegulatoryProps {
  product: IProduct;
}

export const VisualAidRegulatory: React.FC<VisualAidRegulatoryProps> = ({ product }) => {
  const isScheduleH = product.prescriptionType?.toLowerCase().includes('schedule h') || !product.prescriptionType;
  const storageText = product.storage || 'Store below 25°C in a dry, cool and dark place. Protect from direct heat, moisture and sunlight. Keep out of reach of children.';

  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '8px' }}>
        {/* Schedule H Statutory Warning */}
        <div
          style={{
            border: '1.5px solid #DC2626',
            borderRadius: '6px',
            padding: '6px 10px',
            background: '#FEF2F2',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#991B1B', fontWeight: 900, fontSize: '9px', textTransform: 'uppercase', marginBottom: '2px' }}>
            <AlertTriangle size={11} />
            <span>Schedule H Prescription Warning</span>
          </div>
          <p style={{ margin: 0, fontSize: '8px', lineHeight: 1.35, color: '#7F1D1D', fontWeight: 600 }}>
            WARNING: To be sold by retail on the prescription of a Registered Medical Practitioner (RMP) only. Not for self-administration.
          </p>
        </div>

        {/* Storage Directives */}
        <div
          style={{
            border: '1px solid #CBD5E1',
            borderRadius: '6px',
            padding: '6px 10px',
            background: '#F8FAFC',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#334155', fontWeight: 800, fontSize: '8.5px', textTransform: 'uppercase', marginBottom: '2px' }}>
            <Thermometer size={11} />
            <span>Storage &amp; Handling</span>
          </div>
          <p style={{ margin: 0, fontSize: '8px', lineHeight: 1.35, color: '#475569' }}>
            {storageText}
          </p>
        </div>
      </div>
    </div>
  );
};
