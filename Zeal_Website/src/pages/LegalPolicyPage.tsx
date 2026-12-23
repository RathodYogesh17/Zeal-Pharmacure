import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FileText,
  Lock,
  Info,
  Truck,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { Breadcrumb } from '../components/common';
import { PreFooterBanner } from '../components/layout/PreFooterBanner';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  LEGAL_POLICIES,
  LEGAL_POLICY_BY_KEY,
  type PolicyKey,
} from '../constants/legalPolicies';
import { VERIFIED_CORPORATE_ADDRESS, VERIFIED_GOOGLE_MAPS_URL } from '../utils/pharmaUtils';
import { usePageSeo } from '../utils/seoUtils';
import './LegalPolicyStyles.css';

interface LegalPolicyPageProps {
  policyKey?: PolicyKey;
}

const POLICY_ICONS: Record<PolicyKey, React.ReactNode> = {
  terms: <FileText size={16} />,
  privacy: <Lock size={16} />,
  disclaimer: <Info size={16} />,
  shipping: <Truck size={16} />,
  returns: <RotateCcw size={16} />,
  pharmacovigilance: <AlertTriangle size={16} />,
};

export const LegalPolicyPage: React.FC<LegalPolicyPageProps> = ({ policyKey: propPolicyKey }) => {
  const { settings, openFranchiseModal } = useSiteSettings();
  const location = useLocation();
  const cardRef = useRef<HTMLElement>(null);

  const matchedPolicy =
    LEGAL_POLICIES.find((p) => p.path === location.pathname) ||
    (propPolicyKey ? LEGAL_POLICY_BY_KEY[propPolicyKey] : LEGAL_POLICIES[0]);
  const policyKey = matchedPolicy.key;
  const policy = matchedPolicy;

  const corporateAddress = settings.headOfficeAddress || VERIFIED_CORPORATE_ADDRESS;
  const corporatePhone = settings.phone || '+91 9909160190';
  const corporateEmail = settings.email || 'zealpharmacure@gmail.com';
  const telHref = `tel:${corporatePhone.replace(/[^\d+]/g, '')}`;
  const mapsLink =
    settings.headOfficeAddress?.trim() &&
    !settings.headOfficeAddress.includes('Punagam') &&
    !settings.headOfficeAddress.includes('PUNAGAM')
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(corporateAddress)}`
      : VERIFIED_GOOGLE_MAPS_URL;

  usePageSeo({
    title: `${policy.title} | Zeal Pharmacure`,
    description: policy.subtitle,
    canonicalPath: policy.path,
  });

  useEffect(() => {
    const fromPolicyNav = Boolean((location.state as { fromPolicyNav?: boolean } | null)?.fromPolicyNav);

    if (!fromPolicyNav) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    // Switched via sidebar/tabs: keep layout steady, only glide gently if scrolled below card top
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const stickyOffset = window.innerWidth <= 991 ? 132 : 98;
      if (rect.top < stickyOffset) {
        window.scrollTo({
          top: window.scrollY + rect.top - stickyOffset,
          behavior: 'smooth',
        });
      }
    }
  }, [policy.title, policyKey, location.state]);

  return (
    <div className="zp-policy-page">
      {/* 1. Brand Purple Hero Header */}
      <section className="zp-policy-hero">
        <div className="zp-policy-hero-grid-bg" />
        <div className="zp-policy-hero-glow" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div key={policy.key} className="zp-policy-animate-data">
            <Breadcrumb
              items={[
                { label: 'Home', href: '/' },
                { label: 'Legal & Policies' },
                { label: policy.shortLabel },
              ]}
            />

            <div className="zp-policy-badge">
              <ShieldCheck size={13} style={{ color: '#A78BFA' }} />
              <span>{policy.badge}</span>
            </div>

            <h1 className="zp-policy-hero-title">{policy.title}</h1>
            <p className="zp-policy-hero-sub">{policy.subtitle}</p>

            <div className="zp-policy-meta-chips">
              <div className="zp-policy-meta-chip">
                <Building2 size={13} style={{ color: '#A78BFA' }} />
                <span>Zeal Pharmacure • Surat, Gujarat</span>
              </div>
              <div className="zp-policy-meta-chip">
                <CheckCircle2 size={13} style={{ color: '#34D399' }} />
                <span>{policy.effectiveLabel}</span>
              </div>
              <div className="zp-policy-meta-chip">
                <Info size={13} style={{ color: '#FBBF24' }} />
                <span>Scope: {policy.appliesTo}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mobile / Tablet Horizontal Policy Switcher */}
      <div className="zp-policy-mobile-tabs" aria-label="Switch Policy Page">
        <div className="container">
          <div className="zp-policy-mobile-tabs-inner">
            {LEGAL_POLICIES.map((item) => (
              <Link
                key={item.key}
                to={item.path}
                state={{ fromPolicyNav: true }}
                className={`zp-policy-mobile-tab ${item.key === policyKey ? 'is-active' : ''}`}
              >
                {POLICY_ICONS[item.key]}
                <span>{item.shortLabel}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Main Policy Body & Sidebar */}
      <section className="zp-policy-body-section">
        <div className="container">
          <div className="zp-policy-layout">
            {/* Desktop Left Sticky Navigation & Support */}
            <aside className="zp-policy-sidebar" aria-label="Policies Navigation">
              <div className="zp-policy-nav-card">
                <h2 className="zp-policy-nav-heading">Legal &amp; Compliance Pages</h2>
                <nav className="zp-policy-nav-list">
                  {LEGAL_POLICIES.map((item) => (
                    <Link
                      key={item.key}
                      to={item.path}
                      state={{ fromPolicyNav: true }}
                      className={`zp-policy-nav-link ${item.key === policyKey ? 'is-active' : ''}`}
                    >
                      <span className="zp-policy-nav-icon">{POLICY_ICONS[item.key]}</span>
                      <span>{item.shortLabel}</span>
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="zp-policy-support-card">
                <h3 className="zp-policy-support-title">Need Trade Clarification?</h3>
                <p className="zp-policy-support-desc">
                  Connect directly with our Surat-based pharmaceutical marketing and wholesale distribution team.
                </p>
                <div className="zp-policy-support-links">
                  <button
                    type="button"
                    onClick={openFranchiseModal}
                    className="zp-policy-support-btn is-primary"
                  >
                    <span>Stockist / Distributor Enquiry</span>
                    <ArrowRight size={14} />
                  </button>
                  <Link to="/contact" className="zp-policy-support-btn">
                    <Mail size={14} />
                    <span>Contact Business Team</span>
                  </Link>
                </div>
              </div>
            </aside>

            {/* Right Main Policy Content Card */}
            <article ref={cardRef} className="zp-policy-card">
              <div key={policy.key} className="zp-policy-animate-data">
                {/* Key Highlights Header */}
                <div className="zp-policy-card-header">
                  <div className="zp-policy-highlights-grid">
                    {policy.highlights.map((highlight) => (
                      <div key={highlight} className="zp-policy-highlight-box">
                        <CheckCircle2 size={15} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Numbered Policy Sections */}
                <div className="zp-policy-card-body">
                  {policy.sections.map((section, idx) => (
                    <div key={section.title} className="zp-policy-section-block">
                      <div className="zp-policy-section-head">
                        <span className="zp-policy-section-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h2 className="zp-policy-section-title">{section.title}</h2>
                      </div>

                      {section.paragraphs.map((para, pIdx) => (
                        <p key={pIdx} className="zp-policy-para">
                          {para}
                        </p>
                      ))}

                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="zp-policy-bullets">
                          {section.bullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="zp-policy-bullet-item">
                              <CheckCircle2
                                size={15}
                                color="#7C3AED"
                                style={{ flexShrink: 0, marginTop: '3px' }}
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}

                  {/* Policy Specific Notice Callout */}
                  <div className={`zp-policy-notice tone-${policy.notice.tone}`}>
                    <h3 className="zp-policy-notice-title">
                      {policyKey === 'pharmacovigilance' ? (
                        <AlertTriangle size={17} color="#DC2626" style={{ flexShrink: 0 }} />
                      ) : (
                        <ShieldCheck size={17} color="#7C3AED" style={{ flexShrink: 0 }} />
                      )}
                      <span>{policy.notice.title}</span>
                    </h3>
                    <p className="zp-policy-notice-desc">{policy.notice.description}</p>

                    {policy.notice.showDirectContacts && (
                      <div className="zp-policy-contact-row">
                        <a href={telHref} className="zp-policy-contact-pill">
                          <Phone size={14} style={{ color: '#059669', flexShrink: 0 }} />
                          <span>{corporatePhone}</span>
                        </a>
                        <a
                          href={`mailto:${corporateEmail}?subject=${encodeURIComponent(
                            `${policy.title} - Zeal Pharmacure`
                          )}`}
                          className="zp-policy-contact-pill"
                        >
                          <Mail size={14} style={{ color: '#7C3AED', flexShrink: 0 }} />
                          <span>{corporateEmail}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Office & Quick Action Bar */}
              <div className="zp-policy-office-footer">
                <div className="zp-policy-office-info">
                  <MapPin size={16} color="#7C3AED" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#0F172A' }}>
                      {settings.companyName || 'Zeal Pharmacure'}:{' '}
                    </strong>
                    <a
                      href={mapsLink}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#475569', textDecoration: 'none' }}
                    >
                      {corporateAddress}
                    </a>
                  </div>
                </div>

                <div className="zp-policy-office-actions">
                  <Link to="/products" className="zp-policy-cta-btn">
                    <span>Explore Products</span>
                  </Link>
                  <button
                    type="button"
                    onClick={openFranchiseModal}
                    className="zp-policy-cta-btn is-primary"
                  >
                    <span>Become a Stockist</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Standard Website Pre-Footer Banner */}
      <PreFooterBanner />
    </div>
  );
};
