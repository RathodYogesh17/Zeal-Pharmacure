import React from 'react';
import { Layers, FileCheck } from 'lucide-react';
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
  const theme = VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.navy;
  const dosageStr = String(product.dosageForm || 'Dosage Formulation');

  const rows = [
    { label: 'Formulation Name', value: product.name, bold: true },
    { label: 'Active Molecule (Salt)', value: product.genericName || product.composition },
    { label: 'Pharmaceutical Strength', value: product.strength || 'Standard DCGI Formula' },
    { label: 'Dosage Form', value: dosageStr },
    { label: 'Packaging Type', value: product.packaging || 'Standard Packaging' },
    { label: 'Therapeutic Category', value: categoryName },
    { label: 'Sub-Category / Division', value: product.subCategoryName || product.therapeuticClass || 'General Therapeutics' },
    { label: 'Prescription Schedule', value: product.prescriptionType || 'Schedule H (Rx Only)' },
    { label: 'Formulation Code', value: product.productCode || `ZP-${product.slug?.toUpperCase().slice(0, 8) || 'FORM'}` },
  ];

  return (
    <div style={{ marginBottom: '12px' }}>
      <div className="zp-va-section-header">
        <FileCheck size={13} style={{ color: theme.accent }} />
        <h3 className="zp-va-section-title">Pharmaceutical Dossier &amp; Commercial Specifications</h3>
      </div>

      <div
        style={{
          border: '1px solid #E2E8F0',
          borderRadius: '8px',
          overflow: 'hidden',
          background: '#FFFFFF',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={idx}
                style={{
                  background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                  borderBottom: idx < rows.length - 1 ? '1px solid #F1F5F9' : 'none',
                }}
              >
                <td
                  style={{
                    padding: '5px 10px',
                    width: '38%',
                    color: '#64748B',
                    fontWeight: 700,
                    borderRight: '1px solid #F1F5F9',
                  }}
                >
                  {row.label}
                </td>
                <td
                  style={{
                    padding: '5px 10px',
                    color: row.bold ? theme.primary : '#1E293B',
                    fontWeight: row.bold ? 800 : 600,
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
