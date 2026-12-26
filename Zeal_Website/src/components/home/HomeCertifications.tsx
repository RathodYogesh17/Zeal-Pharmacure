import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { isGenuineCertificationRecord } from '../../constants/qualityStandards';
import type { ICertificationItem } from '../../types';
import { AutoSnapCarousel } from '../common/AutoSnapCarousel';

export interface HomeCertificationsProps {
  certifications?: ICertificationItem[];
}

export const HomeCertifications: React.FC<HomeCertificationsProps> = ({ certifications }) => {
  if (!certifications || certifications.length === 0) return null;

  return (
    <section className="zp-section-compact" style={{ padding: '64px 0 72px', background: '#FAF8FF', borderTop: '1px solid #EDE9FE' }}>
      <div className="container">
        {/* Executive Section Header with Right-Side Quality Scorecard */}
        <div className="zp-home-testimonials-header-row">
          <div>
            <div className="zp-home-testimonials-badge">
              <ShieldCheck size={13} />
              <span>QUALITY ASSURANCES</span>
            </div>

            <h2 className="zp-home-testimonials-title">
              Quality, Certifications &amp; <span className="highlight-gradient">Regulatory Compliance</span>
            </h2>

            <p className="zp-home-testimonials-sub">
              Our commitment to quality standards, certified business practices and applicable regulatory requirements.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div className="zp-home-testimonials-scorecard">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CheckCircle2 size={18} style={{ color: '#059669' }} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'Outfit, sans-serif',
                      fontWeight: 900,
                      fontSize: '15px',
                      color: '#0F172A',
                    }}
                  >
                    Quality-Focused Supply
                  </div>
                  <div style={{ fontSize: '11px', color: '#059669', fontWeight: 700 }}>
                    WHO-GMP Manufacturing Partners
                  </div>
                </div>
              </div>
              <div style={{ height: '24px', width: '1px', background: '#E2E8F0' }} />
              <div style={{ fontSize: '11.5px', color: '#475569', fontWeight: 700, lineHeight: 1.3 }}>
                <div>ISO 9001:2015</div>
                <div style={{ color: '#7C3AED', fontSize: '10.5px' }}>Surat, Gujarat</div>
              </div>
            </div>
          </div>
        </div>

        <AutoSnapCarousel
          itemCount={certifications.length}
          intervalMs={5000}
          trackClassName="zp-wide-mobile-cards"
          gridStyle={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '20px' }}
        >
          {certifications.map((c, idx) => {
            const hasVerified = isGenuineCertificationRecord(c);
            return (
              <div
                key={c.id || c._id || idx}
                className="zp-card-interactive zp-wide-mobile-card zp-wide-cert-card"
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1.5px solid #E2E8F0',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)',
                }}
              >
                <div className="zp-wide-cert-inner">
                  <div className="zp-wide-cert-icon-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                    <div
                      className="zp-wide-mobile-icon"
                      style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'var(--zp-primary-light, #F5F3FF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <ShieldCheck size={26} style={{ color: 'var(--zp-primary, #7C3AED)' }} />
                    </div>
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h4 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
                      {c.title}
                    </h4>

                    {hasVerified && (c.code || c.certificateNumber) && (
                      <div style={{ fontSize: '11.5px', color: 'var(--zp-primary, #7C3AED)', fontWeight: 700, marginBottom: '8px' }}>
                        Code: {c.certificateNumber || c.code}
                      </div>
                    )}

                    <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.6, margin: 0 }}>
                      {c.description}
                    </p>
                  </div>
                </div>

                {hasVerified && (c.issuer || c.validUntil) && (
                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F1F5F9', fontSize: '11px', color: '#94A3B8', display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    {c.issuer && <span>Issuer: <strong style={{ color: '#475569' }}>{c.issuer}</strong></span>}
                    {c.validUntil && <span>Valid: <strong style={{ color: '#475569' }}>{c.validUntil}</strong></span>}
                  </div>
                )}
              </div>
            );
          })}
        </AutoSnapCarousel>
      </div>
    </section>
  );
};
