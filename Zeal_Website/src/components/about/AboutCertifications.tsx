import React, { useState } from 'react';
import { FileCheck, ShieldCheck, ExternalLink, X, Award, Calendar, Building2, FileText } from 'lucide-react';
import { SectionHeader, BodyPortal } from '../common';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import {
  QUALITY_STANDARDS,
  findVerifiedCertificationRecord,
} from '../../constants/qualityStandards';
import type { ICertificationItem } from '../../types';

export const AboutCertifications: React.FC = () => {
  const { certifications } = useSiteSettings();
  const [selectedRecord, setSelectedRecord] = useState<{
    cardTitle: string;
    record: ICertificationItem;
  } | null>(null);

  const detailRows = selectedRecord
    ? [
        {
          label: 'Certificate / Licence Number',
          value: selectedRecord.record.certificateNumber || selectedRecord.record.code || '',
          icon: <FileText size={13} style={{ color: '#7C3AED' }} />,
        },
        {
          label: 'Issuing Authority',
          value: selectedRecord.record.issuer || '',
          icon: <Building2 size={13} style={{ color: '#7C3AED' }} />,
        },
        {
          label: 'Validity Details',
          value: selectedRecord.record.validUntil || '',
          icon: <Calendar size={13} style={{ color: '#7C3AED' }} />,
        },
      ].filter((row) => Boolean(row.value.trim()))
    : [];

  return (
    <section className="zp-about-certs-section">
      <div className="container">
        <SectionHeader
          badge="QUALITY ASSURANCES"
          badgeIcon={<ShieldCheck size={13} />}
          title="Quality, Certifications & Regulatory Compliance"
          subtitle="Our commitment to quality standards, certified business practices and applicable regulatory requirements."
          centered={true}
          className="zp-about-certs-heading"
        />

        <div className="zp-about-certs-grid">
          {QUALITY_STANDARDS.map((item) => {
            const verifiedRecord = findVerifiedCertificationRecord(certifications, item.matchTokens);
            return (
              <article key={item.id} className="zp-card-subtle zp-about-cert-card">
                <div className="zp-about-cert-body">
                  <div className="zp-about-cert-icon" aria-hidden="true">
                    <FileCheck size={22} strokeWidth={2} />
                  </div>
                  <h4 className="zp-about-cert-title">{item.title}</h4>
                  <p className="zp-about-cert-desc">{item.description}</p>
                </div>

                {verifiedRecord && (
                  <div className="zp-about-cert-action">
                    <button
                      type="button"
                      className="zp-about-cert-btn"
                      onClick={() =>
                        setSelectedRecord({
                          cardTitle: item.title,
                          record: verifiedRecord,
                        })
                      }
                    >
                      <span>{item.actionLabel}</span>
                      <ExternalLink size={12} />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Verified Certificate / Licence Details Modal */}
      {selectedRecord && (
        <BodyPortal>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="zp-cert-modal-title"
            onClick={() => setSelectedRecord(null)}
            style={{
              position: 'fixed',
              inset: 0,
              width: '100vw',
              height: '100dvh',
              zIndex: 99999,
              background: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              overflowY: 'auto',
            }}
          >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
              background: '#FFFFFF',
              borderRadius: '20px',
              border: '1.5px solid #DDD6FE',
              boxShadow: '0 24px 48px rgba(15, 23, 42, 0.22)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '18px 22px',
                background: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Award size={20} />
                <h3
                  id="zp-cert-modal-title"
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 800,
                    fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                  }}
                >
                  {selectedRecord.record.title || selectedRecord.cardTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close certificate details"
                style={{
                  background: 'rgba(255, 255, 255, 0.16)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '5px',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {detailRows.map((row) => (
                <div
                  key={row.label}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '12px 14px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#64748B',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    {row.icon}
                    <span>{row.label}</span>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                    {row.value}
                  </div>
                </div>
              ))}

              {selectedRecord.record.documentUrl && (
                <a
                  href={selectedRecord.record.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    marginTop: '4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 18px',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #7C3AED 0%, #5218B8 100%)',
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                    fontSize: '13.5px',
                    fontWeight: 800,
                    textDecoration: 'none',
                  }}
                >
                  <span>Open Authentic Document</span>
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
          </div>
        </BodyPortal>
      )}
    </section>
  );
};
