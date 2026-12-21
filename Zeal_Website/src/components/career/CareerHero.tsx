import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ChevronRight, Sparkles, Building2, Users, ShieldCheck, Truck, ArrowRight } from 'lucide-react';
import './CareerStyles.css';

export interface CareerHeroProps {
  totalJobs: number;
}

const HERO_INFO_CARDS = [
  {
    themeClass: 'zp-career-stat-card-purple',
    iconClass: 'zp-career-stat-icon-purple',
    labelClass: 'zp-career-label-purple',
    icon: Users,
    label: 'TEAM STRENGTH',
    value: '23+ Members',
    sub: 'Dedicated Business & Operations Team',
  },
  {
    themeClass: 'zp-career-stat-card-emerald',
    iconClass: 'zp-career-stat-icon-emerald',
    labelClass: 'zp-career-label-emerald',
    icon: Building2,
    label: 'HEAD OFFICE & DEPOT',
    value: 'Surat, Gujarat',
    sub: 'Central Distribution Operations',
  },
  {
    themeClass: 'zp-career-stat-card-cyan',
    iconClass: 'zp-career-stat-icon-cyan',
    labelClass: 'zp-career-label-cyan',
    icon: ShieldCheck,
    label: 'STORAGE PRACTICES',
    value: 'GSDP & FEFO',
    sub: 'Quality-focused Inventory Management',
  },
  {
    themeClass: 'zp-career-stat-card-amber',
    iconClass: 'zp-career-stat-icon-amber',
    labelClass: 'zp-career-label-amber',
    icon: Truck,
    label: 'DISTRIBUTION NETWORK',
    value: 'Pan-India',
    sub: 'Wholesale Distribution Network',
  },
];

export const CareerHero: React.FC<CareerHeroProps> = ({ totalJobs }) => {
  return (
    <section className="zp-career-hero-wrapper">
      {/* Background Ambient Glows */}
      <div className="zp-career-hero-glow-1" />
      <div className="zp-career-hero-glow-2" />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Breadcrumb Navigation */}
        <nav
          className="zp-career-breadcrumb"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: '#CBD5E1',
            marginBottom: '26px',
            fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
          }}
        >
          <Link to="/" style={{ color: '#E9D5FF', textDecoration: 'none', fontWeight: 600 }}>
            Home
          </Link>
          <ChevronRight size={14} color="#94A3B8" />
          <span style={{ color: '#CBD5E1' }}>Company</span>
          <ChevronRight size={14} color="#94A3B8" />
          <span style={{ color: '#FFFFFF', fontWeight: 800 }}>Careers</span>
        </nav>

        <div className="zp-career-hero-grid">
          {/* Left Text Column */}
          <div>
            <div className="zp-career-badge">
              <Sparkles size={14} style={{ color: '#A7F3D0' }} />
              <span>Careers at Zeal Pharmacure</span>
            </div>

            <h1 className="zp-career-hero-title">
              Build Your Career with <span className="highlight">Zeal Pharmacure</span>
            </h1>

            <p className="zp-career-hero-desc">
              Grow with a pharmaceutical marketing and distribution company committed to quality, reliable supply and stronger healthcare partnerships across India. Join our team and contribute to pharmaceutical operations, business development and healthcare distribution.
            </p>

            {/* 4 Information Cards */}
            <div className="zp-career-stats-grid">
              {HERO_INFO_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className={`zp-career-stat-card ${card.themeClass}`}>
                    <div className={`zp-career-stat-icon-wrap ${card.iconClass}`}>
                      <Icon size={20} />
                    </div>
                    <div className="zp-career-stat-info">
                      <span className={`zp-career-stat-label ${card.labelClass}`}>{card.label}</span>
                      <span className="zp-career-stat-val">{card.value}</span>
                      <span className="zp-career-stat-sub">{card.sub}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Career Openings Card */}
          <div>
            <div className="zp-career-spotlight-card">
              <div className="zp-career-spotlight-icon">
                <Briefcase size={28} />
              </div>

              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#A7F3D0',
                  marginBottom: '6px',
                }}
              >
                {totalJobs > 0
                  ? `${totalJobs} Active ${totalJobs === 1 ? 'Vacancy' : 'Vacancies'}`
                  : 'Open Talent Pool'}
              </div>

              <h2
                className="zp-career-spotlight-title"
                style={{
                  fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                  fontSize: 'clamp(22px, 2.4vw, 27px)',
                  fontWeight: 900,
                  color: '#FFFFFF',
                  lineHeight: 1.25,
                  margin: '0 0 10px 0',
                }}
              >
                Explore Career Opportunities
              </h2>

              <p className="zp-career-spotlight-sub" style={{ margin: '0 0 20px 0' }}>
                Discover available positions and become part of the Zeal Pharmacure team.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <a
                  href="#openings"
                  className="zp-career-spotlight-cta"
                  onClick={(e) => {
                    const el = document.getElementById('openings');
                    if (el) {
                      e.preventDefault();
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 24px',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                    fontSize: '13.5px',
                    fontWeight: 800,
                    textDecoration: 'none',
                    boxShadow: '0 4px 16px rgba(124, 58, 237, 0.45)',
                  }}
                >
                  <span>Explore Career Opportunities</span>
                  <ArrowRight size={14} />
                </a>

                <a
                  href="#apply-resume"
                  style={{
                    fontSize: '12px',
                    color: '#CBD5E1',
                    lineHeight: 1.5,
                    textDecoration: 'none',
                    maxWidth: '300px',
                  }}
                >
                  Don&apos;t see a suitable opening?{' '}
                  <strong style={{ color: '#A7F3D0', textDecoration: 'underline' }}>
                    Submit your resume for future opportunities.
                  </strong>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
