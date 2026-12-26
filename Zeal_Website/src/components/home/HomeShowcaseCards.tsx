import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getMediaUrl } from '../../utils/mediaUtils';
import './HomeStyles.css';

export interface HomeShowcaseCardsProps {
  onOpenFranchiseModal: () => void;
}

export const HomeShowcaseCards: React.FC<HomeShowcaseCardsProps> = ({ onOpenFranchiseModal }) => {
  const { productCount, settings } = useSiteSettings();
  const monopolyImg = getMediaUrl((settings as any)?.promoBanners?.cardMonopoly, '/banners/card_stockist_medical_green.jpg');
  const depotImg = getMediaUrl((settings as any)?.promoBanners?.warehouseDepot, '/banners/card_depot_herbal_leaf.jpg');
  return (
    <section className="zp-home-showcase-section zp-hide-mobile-app">
      <div className="container">
        {/* Executive Section Header with Right-Side Logistics Scorecard */}
        <div className="zp-home-testimonials-header-row">
          <div>
            <div className="zp-home-testimonials-badge">
              <ShieldCheck size={13} />
              <span>Pharma Wholesale &amp; Stockist Excellence</span>
            </div>

            <h2 className="zp-home-testimonials-title">
              Direct Depot Supply &amp; <span className="highlight-gradient">Stockist Distribution</span>
            </h2>

            <p className="zp-home-testimonials-sub">
              Build your pharmaceutical distribution business with Zeal Pharmacure. Access a diverse product portfolio, competitive wholesale pricing and dedicated support for authorized stockists and distributors.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div className="zp-home-testimonials-scorecard">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '11.5px', color: '#475569', fontWeight: 700, lineHeight: 1.3 }}>
                <div>Reliable Order Processing</div>
                <div>Distribution Support</div>
                <div style={{ color: '#059669' }}>Pan-India Network</div>
              </div>
            </div>
          </div>
        </div>

        {/* 2 Wide Cards Grid */}
        <div className="zp-home-showcase-grid-2col zp-mobile-hscroll">
          {/* Card 1: Authorized District Stockist & Distribution (Emerald/Mint Theme) */}
          <div
            className="zp-home-wide-card"
            style={{
              background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 50%, #E6FFFA 100%)',
              border: '1.5px solid #A7F3D0',
            }}
          >
            <div className="zp-home-wide-content">
              <span
                className="zp-home-wide-badge"
                style={{ background: '#059669', color: '#FFFFFF' }}
              >
                <Sparkles size={12} />
                <span>AUTHORIZED STOCKIST NETWORK</span>
              </span>

              <h3
                className="zp-home-wide-title"
                style={{ color: '#064E3B' }}
              >
                Become an Authorized Stockist
              </h3>

              <p
                className="zp-home-wide-desc"
                style={{ color: '#047857' }}
              >
                Partner with Zeal Pharmacure as an authorized stockist. Get access to a growing pharmaceutical product portfolio, competitive wholesale pricing, promotional support and reliable order coordination.
              </p>

              <button
                type="button"
                onClick={onOpenFranchiseModal}
                className="zp-home-wide-btn"
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  boxShadow: '0 4px 14px rgba(5, 150, 105, 0.35)',
                }}
              >
                <span>Become a Stockist</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="zp-home-wide-img-wrap">
              <img
                src={monopolyImg}
                alt="Zeal Pharmacure Monopoly Formulations and Doctor Sample Kit"
                className="zp-home-wide-img"
              />
            </div>
          </div>

          {/* Card 2: Central Logistics Depot & Formulations (Royal Purple Theme) */}
          <div
            className="zp-home-wide-card"
            style={{
              background: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 50%, #DDD6FE 100%)',
              border: '1.5px solid #DDD6FE',
            }}
          >
            <div className="zp-home-wide-content">
              <span
                className="zp-home-wide-badge"
                style={{ background: 'var(--zp-primary, #7C3AED)', color: '#FFFFFF' }}
              >
                <ShieldCheck size={12} />
                <span>CENTRAL DEPOT &amp; {productCount}+ FORMULATIONS</span>
              </span>

              <h3
                className="zp-home-wide-title"
                style={{ color: '#2E1065' }}
              >
                Direct Depot Supply &amp; Bulk Ordering
              </h3>

              <p
                className="zp-home-wide-desc"
                style={{ color: '#4C1D95' }}
              >
                Explore our pharmaceutical product portfolio with wholesale purchasing options, organized order processing and coordinated dispatch support for stockists and distribution partners.
              </p>

              <Link
                to="/products"
                className="zp-home-wide-btn"
                style={{
                  background: 'linear-gradient(135deg, #7C3AED 0%, #7C3AED 100%)',
                  boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)',
                }}
              >
                <span>Explore Our Products</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="zp-home-wide-img-wrap">
              <img
                src={depotImg}
                alt="Zeal Pharmacure Central Logistics Warehouse"
                className="zp-home-wide-img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
