import React from 'react';
import { FileCheck } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';

interface VisualAidSpecificationsProps {
  product: IProduct;
  config: IVisualAidConfig;
  categoryName: string;
}

export const VisualAidSpecifications: React.FC<VisualAidSpecificationsProps> = ({
  product,
  config,
  categoryName,
}) => {
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple;

  const rows = [
    { label: 'Pharmaceutical Strength / Grade', value: product.strength || 'Standard Pharmacopoeial Specification (IP/BP)' },
    { label: 'Prescription Schedule', value: product.prescriptionType || 'Schedule H (Rx Only)' },
    { label: 'Formulation Product Code', value: product.productCode || `ZP-${(product.slug || product.name || 'FORM').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)}`, isCode: true },
    { label: 'Target Therapeutic Division', value: product.subCategoryName || product.therapeuticClass || categoryName },
    { label: 'Recommended Storage', value: product.storage || 'Store below 25°C in a dry place. Protect from moisture & direct sunlight.' },
    { label: 'Quality Accreditation', value: 'WHO-GMP & ISO 9001:2015 Certified Manufacturing' },
    { label: 'Supply & Distribution Hub', value: 'Surat Central Depot, Gujarat, India (Pan-India Dispatch)' },
  ];

  return (
    <div style={{ marginBottom: '14px' }}>
      <div className="zp-va-section-header">
        <FileCheck size={15} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Regulatory Dossier &amp; Commercial Specifications</h3>
      </div>

      <div
        style={{
          border: '1.5px solid #E2E8F0',
          borderRadius: '8px',
          overflow: 'hidden',
          background: '#FFFFFF',
          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10.5px' }}>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={idx}
                style={{
                  background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                  borderBottom: idx < rows.length - 1 ? '1px solid #E2E8F0' : 'none',
                }}
              >
                <td
                  style={{
                    padding: '8px 14px',
                    width: '38%',
                    color: '#475569',
                    fontWeight: 700,
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  {row.label}
                </td>
                <td
                  style={{
                    padding: '8px 14px',
                    color: row.isCode ? theme.primary : '#0F172A',
                    fontWeight: row.isCode ? 800 : 600,
                  }}
                >
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
