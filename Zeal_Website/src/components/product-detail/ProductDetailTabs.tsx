import React, { useState } from 'react';
import {
  FileText,
  Package,
  Star,
  ShieldCheck,
  Send,
  Pill,
  Check,
  AlertTriangle,
  HelpCircle,
  ShieldAlert,
  Award,
  Sparkles,
  Download,
  Building2,
} from 'lucide-react';
import type { IProduct } from '../../types';
import {
  VERIFIED_CORPORATE_ADDRESS,
  getProductPackDisplay,
  hasProductDossier,
} from '../../utils/pharmaUtils';
import { getMediaUrl } from '../../utils/mediaUtils';

interface ProductDetailTabsProps {
  product: IProduct;
  categoryName: string;
  activeTab: 'clinical' | 'commercial' | 'reviews';
  setActiveTab: (tab: 'clinical' | 'commercial' | 'reviews') => void;
  reviewForm: {
    doctorName: string;
    clinicName: string;
    qualification: string;
    rating: number;
    reviewText: string;
  };
  setReviewForm: React.Dispatch<React.SetStateAction<{
    doctorName: string;
    clinicName: string;
    qualification: string;
    rating: number;
    reviewText: string;
  }>>;
  submittingReview: boolean;
  reviewSuccess: string;
  reviewError: string;
  handleReviewSubmit: (e: React.FormEvent) => void;
}

export const ProductDetailTabs: React.FC<ProductDetailTabsProps> = ({
  product,
  categoryName,
  activeTab,
  setActiveTab,
  reviewForm,
  setReviewForm,
  submittingReview,
  reviewSuccess,
  reviewError,
  handleReviewSubmit,
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const packDisplay = getProductPackDisplay(product.packaging, product.packSize);
  const dossierAvailable = hasProductDossier(product);

  const indicationList = Array.isArray(product.indicationTags) && product.indicationTags.length > 0
    ? product.indicationTags
    : Array.isArray(product.indications) && product.indications.length > 0
    ? product.indications.map((i: any) => typeof i === 'string' ? i : i.name).filter(Boolean)
    : [];

  return (
    <div className="zp-tabs-wrapper">
      {/* 3 EQUAL TABS WITHOUT HORIZONTAL SCROLLBAR ON DESKTOP, SCROLLABLE/TOUCH ON MOBILE */}
      <div className="zp-tabs-header">
        {[
          { id: 'clinical' as const, label: '1. Pharmacology & Profile', icon: <FileText size={16} /> },
          { id: 'commercial' as const, label: '2. Commercial & Packaging', icon: <Package size={16} /> },
          {
            id: 'reviews' as const,
            label: product.totalReviews && product.totalReviews > 0
              ? `3. Doctor Information (${product.totalReviews})`
              : '3. Doctor Information',
            icon: <Star size={16} />,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`zp-tab-button ${activeTab === t.id ? 'is-active' : ''}`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* CONTENT BODY */}
      <div key={activeTab} className="zp-tabs-content-body zp-data-enter">
        {/* TAB 1: PHARMACOLOGY, INDICATIONS & SAFETY (3 MERGED SUB-SECTIONS) */}
        {activeTab === 'clinical' && (
          <div className="zp-tabs-sections-stack" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* SUB-SECTION 1: PHARMACOLOGY PROFILE */}
            <div
              className="zp-tabs-subcard"
              style={{
                background: '#FAF5FF',
                border: '1.5px solid #DDD6FE',
              }}
            >
              <div className="zp-tabs-section-header" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                <span
                  className="zp-tabs-section-badge"
                  style={{
                    background: 'var(--zp-primary)',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '20px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Section 1
                </span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                  Pharmacology Profile &amp; Mode of Action
                </h3>
              </div>

              <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.7, marginBottom: '18px' }}>
                {product.description ||
                  `${product.name} is a ${categoryName.toLowerCase()} pharmaceutical formulation marketed by Zeal Pharmacure and manufactured through quality-focused third-party manufacturing partners.`}
              </p>

              <div className="zp-tabs-inner-box" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #E9D5FF' }}>
                <div
                  className="zp-flex-center"
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: '#EDE9FE',
                    color: 'var(--zp-primary)',
                    flexShrink: 0,
                  }}
                >
                  <Pill size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block', marginBottom: '4px' }}>
                    Active Pharmaceutical Salt:
                  </strong>
                  <div style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.5 }}>
                    {product.composition || product.genericName}
                  </div>
                </div>
              </div>

              {/* Key Clinical Advantages */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                  gap: '10px',
                  marginTop: '16px',
                }}
              >
                {[
                  'Quality-focused manufacturing partner sourcing',
                  'Consistent packaging & batch documentation',
                  'Organized distribution from Surat, Gujarat',
                  'Available for wholesale & stockist enquiries',
                ].map((adv, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155' }}>
                    <Check size={15} color="#059669" />
                    <span>{adv}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* SUB-SECTION 2: INDICATIONS & DOSAGE */}
            <div
              className="zp-tabs-subcard"
              style={{
                background: '#ECFDF5',
                border: '1.5px solid #A7F3D0',
              }}
            >
              <div className="zp-tabs-section-header" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                <span
                  className="zp-tabs-section-badge"
                  style={{
                    background: '#059669',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '20px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Section 2
                </span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                  Clinical Indications &amp; Dosage Administration
                </h3>
              </div>

              {/* How should you use this medication? */}
              <div className="zp-tabs-inner-box" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #A7F3D0', marginBottom: '16px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: '#D1FAE5',
                    color: '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <HelpCircle size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block', marginBottom: '4px' }}>
                    How should you use this formulation?
                  </strong>
                  <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                    {product.howToUse ||
                      `Administer this ${product.dosageForm?.toLowerCase() || 'formulation'} strictly in accordance with registered medical practitioner guidance. Ensure regular intervals between doses to maintain steady therapeutic concentrations. For oral dosages, swallow whole with a glass of water without crushing or chewing.`}
                  </p>
                </div>
              </div>

              <div>
                <strong style={{ fontSize: '13.5px', color: '#065F46', display: 'block', marginBottom: '10px' }}>
                  Therapeutic Indications &amp; Clinical Scope:
                </strong>
                {indicationList.length > 0 ? (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                      gap: '10px',
                    }}
                  >
                    {indicationList.map((ind, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '13px',
                          color: '#1E293B',
                          background: '#FFFFFF',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: '1px solid #D1FAE5',
                        }}
                      >
                        <Check size={15} color="#059669" />
                        <span>{ind}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '13.5px', color: '#334155', background: '#FFFFFF', padding: '12px 14px', borderRadius: '8px', border: '1px solid #D1FAE5' }}>
                    Indicated for clinical use strictly as prescribed by a registered medical practitioner in accordance with product labeling and therapeutic category ({categoryName}).
                  </div>
                )}
              </div>
            </div>

            {/* SUB-SECTION 3: SAFETY & WARNINGS */}
            <div
              className="zp-tabs-subcard"
              style={{
                background: '#FFFBEB',
                border: '1.5px solid #FDE68A',
              }}
            >
              <div className="zp-tabs-section-header" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                <span
                  className="zp-tabs-section-badge"
                  style={{
                    background: '#D97706',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '20px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Section 3
                </span>
                <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', margin: 0 }}>
                  Safety Warnings &amp; Precautions
                </h3>
              </div>

              <div className="zp-tabs-inner-box" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #FDE68A', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: '#FEF3C7',
                    color: '#B45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block', marginBottom: '4px' }}>
                    Precautions &amp; Contraindications:
                  </strong>
                  <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                    {product.precautions ||
                      product.warnings ||
                      product.contraindications ||
                      'Use strictly under medical supervision. Avoid self-medication and review approved prescribing information for contraindications or drug interactions.'}
                  </p>
                  {product.contraindications && product.precautions && (
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.6, margin: '8px 0 0 0' }}>
                      <strong>Contraindications:</strong> {product.contraindications}
                    </p>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #FDE68A' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: '#FEF3C7',
                    color: '#B45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ShieldAlert size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block', marginBottom: '4px' }}>
                    Side Effects &amp; Special Populations:
                  </strong>
                  <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                    {product.sideEffects ||
                      'Consult a healthcare professional immediately if any adverse reactions or hypersensitivity occur during therapy.'}
                  </p>
                  {(product.pregnancyInfo || product.lactationInfo) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px', fontSize: '12.5px', color: '#475569' }}>
                      {product.pregnancyInfo && (
                        <div><strong>Pregnancy:</strong> {product.pregnancyInfo}</div>
                      )}
                      {product.lactationInfo && (
                        <div><strong>Lactation:</strong> {product.lactationInfo}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: COMMERCIAL & PACKAGING */}
        {activeTab === 'commercial' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#0F172A', marginBottom: '8px' }}>
                Commercial Distribution &amp; Packaging Specifications
              </h3>
              <p style={{ fontSize: '14.5px', color: '#64748B', lineHeight: 1.7 }}>
                Manufactured through third-party pharmaceutical manufacturing partners and marketed under the Zeal Pharmacure brand.
              </p>
            </div>

            {/* Packaging and Storage */}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: '#F8FAFC', padding: '20px', borderRadius: '16px', border: '1.5px solid #E2E8F0' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: '#FAF5FF',
                  color: 'var(--zp-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              >
                <Package size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
                  Storage, Stability &amp; Handling Instructions
                </h4>
                <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.65, margin: '0 0 12px 0' }}>
                  {product.storage ||
                    'Store below 25°C in a dry place. Protect from moisture and direct sunlight. Keep out of reach of children.'}
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ background: '#FAF5FF', color: 'var(--zp-primary)', padding: '5px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 700, border: '1px solid #DDD6FE' }}>
                    Packaging: {packDisplay}
                  </span>
                  {product.mrp !== undefined && product.mrp !== null && (
                    <span style={{ background: '#FFFBEB', color: '#B45309', padding: '5px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 700, border: '1px solid #FDE68A' }}>
                      MRP: ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span style={{ background: '#ECFDF5', color: '#059669', padding: '5px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 700, border: '1px solid #A7F3D0' }}>
                    Third-Party Quality Sourcing
                  </span>
                  <span style={{ background: '#EFF6FF', color: '#1D4ED8', padding: '5px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 700, border: '1px solid #BFDBFE' }}>
                    Stockist &amp; Wholesale Supply
                  </span>
                </div>
              </div>
            </div>

            {/* Regulatory & Sourcing Blueprint (Marketed By vs Manufactured At) */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1.5px solid #E2E8F0',
                padding: '20px',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
              }}
            >
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building2 size={18} style={{ color: 'var(--zp-primary)' }} />
                <span>Regulatory &amp; Manufacturing Compliance</span>
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '14px' }}>
                <div style={{ background: '#FAF5FF', border: '1px solid #DDD6FE', borderRadius: '10px', padding: '12px 14px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#7C3AED', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>
                    Marketed By
                  </span>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                    Zeal Pharmacure
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    Pharmaceutical Marketing &amp; Distribution • Surat, Gujarat
                  </div>
                </div>

                <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '10px', padding: '12px 14px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>
                    Manufactured By
                  </span>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                    {product.manufacturer || 'Third-Party Quality Manufacturing Partner'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    Contract Pharmaceutical Manufacturing Partner
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '12px 14px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>
                    Central Dispatch Hub
                  </span>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                    Surat Central Logistics Depot
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    {VERIFIED_CORPORATE_ADDRESS}
                  </div>
                </div>
              </div>
            </div>

            {/* Stockist Supply Notice */}
            <div
              style={{
                background: 'linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 100%)',
                borderRadius: '16px',
                border: '1.5px solid #DDD6FE',
                padding: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <ShieldCheck size={26} color="var(--zp-primary)" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.6 }}>
                <strong style={{ color: '#0F172A' }}>Wholesale &amp; Stockist Enquiry:</strong> Wholesale trade pricing and stockist terms are shared directly through our Business Development team based in Surat, Gujarat. Final commercial terms are subject to formal agreement.
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DOCTOR INFORMATION & VERIFIED FEEDBACK */}
        {activeTab === 'reviews' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Prescriber & Medical Reference Card */}
            <div
              style={{
                background: 'linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 100%)',
                border: '1.5px solid #DDD6FE',
                borderRadius: '20px',
                padding: '24px 26px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: '22px',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#FFFFFF', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800, color: 'var(--zp-primary)', marginBottom: '10px', border: '1px solid #E9D5FF' }}>
                  <Award size={13} />
                  <span>For Healthcare Professionals</span>
                </div>

                {product.totalReviews && product.totalReviews > 0 && product.averageRating ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                      <span style={{ fontSize: '34px', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.5px' }}>
                        {product.averageRating.toFixed(1)}
                      </span>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#64748B' }}>/ 5.0</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', margin: '4px 0 8px' }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={16} fill={s <= Math.round(product.averageRating || 0) ? '#F59E0B' : 'none'} color="#F59E0B" />
                      ))}
                      <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', marginLeft: '6px' }}>
                        {product.totalReviews} Submitted Review{product.totalReviews === 1 ? '' : 's'}
                      </span>
                    </div>
                  </>
                ) : (
                  <h4 style={{ fontSize: '19px', fontWeight: 900, color: '#0F172A', margin: '0 0 8px 0' }}>
                    Physician &amp; Clinical Reference
                  </h4>
                )}

                <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.6 }}>
                  Detailed composition, dosage form, pack format and approved usage reference for registered medical practitioners and healthcare buyers.
                </p>

                {dossierAvailable && (
                  <button
                    type="button"
                    onClick={() => window.open(getMediaUrl(product.brochureUrl!), '_blank', 'noopener,noreferrer')}
                    style={{
                      marginTop: '14px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: '#FFFFFF',
                      border: '1.5px solid #DDD6FE',
                      color: 'var(--zp-primary)',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Download size={14} />
                    <span>Open Product Dossier (PDF)</span>
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: '#FFFFFF', padding: '18px 20px', borderRadius: '16px', border: '1px solid #EDE9FE' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1E293B', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={15} color="var(--zp-primary)" />
                  <span>Verified Formulation Snapshot</span>
                </div>
                <div style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.55 }}>
                  <div><strong style={{ color: '#0F172A' }}>Composition:</strong> {product.composition || product.genericName}</div>
                  <div style={{ marginTop: '4px' }}><strong style={{ color: '#0F172A' }}>Dosage &amp; Pack:</strong> {product.dosageForm || 'Formulation'} ({packDisplay})</div>
                  {product.prescriptionType && (
                    <div style={{ marginTop: '4px' }}><strong style={{ color: '#0F172A' }}>Schedule / Class:</strong> {product.prescriptionType}</div>
                  )}
                  {product.licenseNumber && (
                    <div style={{ marginTop: '4px' }}><strong style={{ color: '#0F172A' }}>Licence Ref:</strong> {product.licenseNumber}</div>
                  )}
                </div>
              </div>
            </div>

            {/* INTERACTIVE REVIEW FORM */}
            <form
              onSubmit={handleReviewSubmit}
              style={{
                background: '#F8FAFC',
                borderRadius: '18px',
                border: '1.5px solid #E2E8F0',
                padding: '24px',
              }}
            >
              <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Send size={16} color="var(--zp-primary)" />
                <span>Submit Clinical Feedback or Stockist Review</span>
              </h4>

              {reviewSuccess && (
                <div style={{ background: '#ECFDF5', color: '#059669', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px', fontWeight: 600 }}>
                  {reviewSuccess}
                </div>
              )}

              {reviewError && (
                <div style={{ background: '#FEF2F2', color: '#DC2626', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px', fontWeight: 600 }}>
                  {reviewError}
                </div>
              )}

              {/* 5 Yellow Stars Interactive Selector */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Select Clinical Rating:
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const isFilled = (hoverRating !== null ? hoverRating : reviewForm.rating) >= starVal;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setReviewForm((prev) => ({ ...prev, rating: starVal }))}
                        onMouseEnter={() => setHoverRating(starVal)}
                        onMouseLeave={() => setHoverRating(null)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'transform 0.15s ease',
                          transform: hoverRating === starVal ? 'scale(1.2)' : 'scale(1)',
                        }}
                      >
                        <Star
                          size={24}
                          fill={isFilled ? '#F59E0B' : 'none'}
                          color={isFilled ? '#F59E0B' : '#CBD5E1'}
                          strokeWidth={2}
                        />
                      </button>
                    );
                  })}
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#D97706', marginLeft: '6px' }}>
                    {hoverRating !== null ? hoverRating : reviewForm.rating} / 5 Stars
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.doctorName}
                    onChange={(e) => setReviewForm({ ...reviewForm, doctorName: e.target.value })}
                    placeholder="Enter Your Full Name"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Clinic / Hospital / Agency
                  </label>
                  <input
                    type="text"
                    value={reviewForm.clinicName}
                    onChange={(e) => setReviewForm({ ...reviewForm, clinicName: e.target.value })}
                    placeholder="Enter Clinic, Hospital or Agency Name"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Clinical Feedback &amp; Prescription Experience *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewForm.reviewText}
                  onChange={(e) => setReviewForm({ ...reviewForm, reviewText: e.target.value })}
                  placeholder="Share clinical efficacy, patient tolerance, or distribution feedback..."
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    resize: 'none',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="btn btn-primary"
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Send size={14} />
                <span>{submittingReview ? 'Submitting...' : 'Submit Doctor Review'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
