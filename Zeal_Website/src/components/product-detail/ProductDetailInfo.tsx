import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  Download,
  ShieldCheck,
  Award,
  Sparkles,
  PlusCircle,
  Check,
  Truck,
  Share2,
  FileText,
  IndianRupee,
  Tag,
  BellRing,
} from 'lucide-react';
import type { IProduct } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { buildDirect1ClickWhatsAppMessage } from '../../utils/whatsappMessageBuilder';
import {
  buildProductShareLines,
  extractSaltTokens,
  getProductPackDisplay,
  getProductStockDisplay,
  hasProductDossier,
} from '../../utils/pharmaUtils';
import { getMediaUrl } from '../../utils/mediaUtils';
import { trackConversionEvent } from '../../utils/analytics';
import { VisualAidModal } from '../visual-aid';

interface ProductDetailInfoProps {
  product: IProduct;
  categoryName: string;
  selectedVolume: string;
  onVolumeChange: (volume: string) => void;
  onWholesaleEnquiry: (quantity: string) => void;
  onIndividualEnquiry: () => void;
  onStockistEnquiry: () => void;
  isBulkSelected?: boolean;
  onToggleBulk?: () => void;
}

interface IWholesaleLotTier {
  label: string;
  count: number;
  tierName: string;
  perk: string;
  badgeColor: string;
  badgeBg: string;
}

const WHOLESALE_LOT_TIERS: IWholesaleLotTier[] = [
  { label: '10 Packs', count: 10, tierName: 'Sample Trial', perk: 'Chemist Sampling', badgeColor: '#475569', badgeBg: '#F1F5F9' },
  { label: '50 Packs', count: 50, tierName: 'Retail Chemist Lot', perk: 'Standard Chemist Margin', badgeColor: '#1D4ED8', badgeBg: '#EFF6FF' },
  { label: '100 Packs', count: 100, tierName: 'Wholesale Lot', perk: 'Priority Dispatch + Scheme', badgeColor: '#6D28D9', badgeBg: '#F5F3FF' },
  { label: '250 Packs', count: 250, tierName: 'Stockist Lot', perk: 'Volume Scheme + Visual Aid', badgeColor: '#047857', badgeBg: '#ECFDF5' },
  { label: '500 Packs', count: 500, tierName: 'District Depot Lot', perk: 'Distributor Slab + Promo Kit', badgeColor: '#B45309', badgeBg: '#FEF3C7' },
  { label: '1000+ Packs', count: 1000, tierName: 'Super Stockist Lot', perk: 'Institutional & State Slab', badgeColor: '#991B1B', badgeBg: '#FEE2E2' },
];

export const ProductDetailInfo: React.FC<ProductDetailInfoProps> = ({
  product,
  categoryName,
  selectedVolume,
  onVolumeChange,
  onWholesaleEnquiry,
  onIndividualEnquiry,
  onStockistEnquiry,
  isBulkSelected = false,
  onToggleBulk,
}) => {
  const [copiedShare, setCopiedShare] = useState(false);
  const [isVisualAidOpen, setIsVisualAidOpen] = useState(false);
  const { user } = useAuth();
  const { settings } = useSiteSettings();
  const stockInfo = getProductStockDisplay(product.availabilityStatus);
  const packDisplay = getProductPackDisplay(product.packaging, product.packSize);
  const dossierAvailable = hasProductDossier(product);
  const saltTokens = useMemo(
    () => extractSaltTokens(product.composition || product.genericName),
    [product.composition, product.genericName]
  );
  const activeTier = useMemo(
    () => WHOLESALE_LOT_TIERS.find((t) => t.label === selectedVolume) || WHOLESALE_LOT_TIERS[2],
    [selectedVolume]
  );
  const estimatedLotMrpValue =
    product.mrp && Number(product.mrp) > 0
      ? Math.round(Number(product.mrp) * activeTier.count).toLocaleString('en-IN')
      : null;

  // 1-Click Direct WhatsApp Enquiry (Bina Login Ke)
  const handleDirectWhatsApp = () => {
    const waText = buildDirect1ClickWhatsAppMessage({
      productName: product.name,
      genericName: product.genericName || product.composition,
      dosageForm: product.dosageForm,
      packaging: product.packaging,
      mrp: product.mrp,
      quantity: selectedVolume,
      productUrl: window.location.href,
      authUser: user ? {
        name: user.name,
        phone: user.phone,
        email: user.email,
      } : undefined,
    });
    const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
    trackConversionEvent('whatsapp_product_enquiry', { label: product.slug || product.name, volume: selectedVolume });
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(waText)}`, '_blank');
  };

  const handleShareClick = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleWhatsAppShare = () => {
    const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const shareUrl = isLocal
      ? `https://zealpharmacure.com/products/${product.slug || product._id}`
      : window.location.href;

    const phone = settings?.whatsappNumber || '+91 9909160190';
    const shareText = buildProductShareLines(shareUrl, phone).join('\n');
    trackConversionEvent('share_product_link', { label: product.slug || product.name });
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const handleOpenDossier = () => {
    if (product.brochureUrl && product.brochureUrl.trim()) {
      window.open(getMediaUrl(product.brochureUrl), '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="zp-product-info-col" style={{ display: 'flex', flexDirection: 'column', gap: '18px', minWidth: 0, width: '100%' }}>
      {/* 1. Header Badges & Product Title */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
          <span className="zp-badge-purple" style={{ fontSize: '11.5px', padding: '4px 10px' }}>
            {product.dosageForm || 'Pharmaceutical'}
          </span>

          <span className="zp-badge-green" style={{ fontSize: '11.5px', padding: '4px 10px' }}>
            {categoryName}
          </span>

          {product.isNewLaunch && (
            <span
              style={{
                background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 800,
                padding: '3px 8px',
                borderRadius: '6px',
                letterSpacing: '0.03em',
              }}
            >
              NEW LAUNCH
            </span>
          )}

          <span
            className="zp-hide-mobile-app"
            style={{
              background: '#EFF6FF',
              color: '#1D4ED8',
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '11.5px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <ShieldCheck size={13} />
            <span>{product.manufacturer ? 'Third-Party Quality Partner' : 'Quality-Focused Partner Sourcing'}</span>
          </span>
        </div>

        <h1 className="zp-product-info-title">
          {product.name}
        </h1>

        {/* Generic Molecule / Salt */}
        {product.genericName && (
          <div
            style={{
              fontSize: '14.5px',
              color: 'var(--zp-primary)',
              fontWeight: 700,
              lineHeight: 1.4,
            }}
          >
            {product.genericName}
          </div>
        )}

        {/* Short Product Description (shown directly from DB when available) */}
        {product.shortDescription && product.shortDescription.trim() && (
          <p
            style={{
              fontSize: '13.5px',
              color: '#475569',
              lineHeight: 1.6,
              margin: '8px 0 0 0',
            }}
          >
            {product.shortDescription}
          </p>
        )}
      </div>

      {/* 2. Doctor Ratings & Quality Certification Summary */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          paddingBottom: '14px',
          borderBottom: '1px solid #F1F5F9',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={() => document.getElementById('product-reviews-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            flexWrap: 'wrap',
          }}
          title="Read or write verified product reviews"
        >
          <RatingStars
            rating={product.averageRating}
            totalReviews={product.totalReviews}
            fallbackText="Quality-Focused Formulation"
            size={14}
          />
          {product.totalReviews && product.totalReviews > 0 ? (
            <span style={{ fontSize: '12px', color: '#64748B' }}>
              ({product.totalReviews} Verified Reviews)
            </span>
          ) : (
            <span style={{ fontSize: '12px', color: '#7C3AED', fontWeight: 700 }}>
              • Write a Review
            </span>
          )}
        </button>
        {!product.totalReviews && (
          <span style={{ fontSize: '12px', color: '#64748B' }}>
            Pack Size: {packDisplay}
          </span>
        )}
        <span
          style={{
            fontSize: '12px',
            color: stockInfo.textColor,
            background: stockInfo.badgeBg,
            border: `1px solid ${stockInfo.badgeBorder}`,
            padding: '2px 9px',
            borderRadius: '999px',
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: stockInfo.dotColor,
            }}
          />
          {stockInfo.label}
        </span>
      </div>

      {/* MRP Price Box — shown only when MRP is set (compact box on one side) */}
      {product.mrp !== undefined && product.mrp !== null && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
          <div className="zp-mrp-detail-box">
            <div className="zp-mrp-detail-label">
              <Tag size={13} />
              <span>MRP</span>
            </div>
            <div className="zp-mrp-detail-price">
              <IndianRupee size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '2px', strokeWidth: 2.5 }} />
              {product.mrp.toLocaleString('en-IN')}
            </div>
            <span className="zp-mrp-detail-note">Incl. all taxes</span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500 }}>
            Maximum Retail Price only. Authorized stockist &amp; wholesale trade pricing is shared via enquiry.
          </span>
        </div>
      )}

      {/* 3. Key Bullet Highlights (hidden on <=768px mobile app view to prioritize product specs & pricing) */}
      <div
        className="zp-pd-highlights-box zp-hide-mobile-app"
        style={{
          background: '#F8FAFC',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          padding: '14px 16px',
        }}
      >
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            fontSize: '13px',
            color: '#334155',
          }}
        >
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={15} style={{ color: '#059669', flexShrink: 0 }} />
            <span><strong>Brand Quality Focus:</strong> Manufactured through third-party pharmaceutical manufacturing partners.</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={15} style={{ color: '#059669', flexShrink: 0 }} />
            <span><strong>Wholesale &amp; Stockist Supply:</strong> Trade pricing shared through our Stockist &amp; Wholesale Enquiry desk.</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={15} style={{ color: '#059669', flexShrink: 0 }} />
            <span><strong>Product Dossier &amp; Visual Aid:</strong> Dedicated product information sheet available per formulation.</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={15} style={{ color: '#059669', flexShrink: 0 }} />
            <span><strong>Surat-Based Distribution:</strong> Organized logistics dispatch from Zeal Pharmacure, Surat, Gujarat.</span>
          </li>
        </ul>
      </div>

      {/* 4. Active Pharmaceutical Composition Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 100%)',
          border: '1.5px solid #DDD6FE',
          borderRadius: '12px',
          padding: '14px 16px',
        }}
      >
        <div
          style={{
            fontSize: '11px',
            fontWeight: 800,
            color: '#7C3AED',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Sparkles size={13} />
          <span>Active Pharmaceutical Formulation</span>
        </div>
        <p
          style={{
            fontSize: '13.5px',
            color: '#1E293B',
            fontWeight: 600,
            lineHeight: 1.5,
            margin: 0,
          }}
        >
          {product.composition}
        </p>

        {saltTokens.length > 0 && (
          <div className="zp-salt-chips-wrap">
            <span className="zp-salt-chips-label">Explore by Molecule:</span>
            <div className="zp-salt-chips-list">
              {saltTokens.map((salt) => (
                <Link
                  key={salt.label}
                  to={`/products?search=${encodeURIComponent(salt.searchTerm)}`}
                  className="zp-salt-chip-link"
                  title={`Browse Zeal Pharmacure formulations containing ${salt.label}`}
                >
                  {salt.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4B. Upcoming Stock / Packshot Updating Lead Capture */}
      {(product.availabilityStatus === 'OUT_OF_STOCK' || !product.featuredImage) && (
        <div className="zp-stock-alert-strip">
          <div className="zp-stock-alert-copy">
            <div className="zp-stock-alert-title">
              <BellRing size={13} />
              <span>
                {product.availabilityStatus === 'OUT_OF_STOCK'
                  ? 'Upcoming Stock — Pre-Book / Restock Alert'
                  : 'New Packshot Updating — Trade Supply Active'}
              </span>
            </div>
            <p className="zp-stock-alert-desc">
              {product.availabilityStatus === 'OUT_OF_STOCK'
                ? 'This formulation is scheduled for upcoming batch arrival. Reserve priority stock or get a WhatsApp alert once dispatched.'
                : 'Live pack photo is being updated as new cartons arrive. Formulations and wholesale PTR/PTS trade slabs are available on enquiry.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
              const text = `Hello Zeal Pharmacure! Please notify me once ${product.name} (${product.composition || 'formulation'}) batch & packshot arrive, and share the wholesale PTR/PTS rate.`;
              trackConversionEvent('notify_restock_whatsapp', { label: product.slug || product.name });
              window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(text)}`, '_blank');
            }}
            className="zp-stock-alert-btn"
          >
            <WhatsAppIcon size={14} />
            <span>Notify on Arrival</span>
          </button>
        </div>
      )}

      {/* 5. Pack Size & Bulk Quantity Selector */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>
            Select Required Pack Quantity <span style={{ color: '#64748B', fontWeight: 600 }}>({packDisplay})</span>:
          </div>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--zp-primary)', background: '#FAF5FF', border: '1px solid #DDD6FE', padding: '2px 10px', borderRadius: '999px' }}>
            Selected: {selectedVolume}
          </span>
        </div>
        <div className="zp-pd-volume-grid" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {WHOLESALE_LOT_TIERS.map((tier) => {
            const vol = tier.label;
            const isSelected = selectedVolume === vol;
            return (
              <button
                key={vol}
                type="button"
                onClick={() => onVolumeChange(vol)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  border: isSelected ? '1.5px solid var(--zp-primary)' : '1px solid #CBD5E1',
                  background: isSelected ? '#FAF5FF' : '#FFFFFF',
                  color: isSelected ? 'var(--zp-primary)' : '#475569',
                  boxShadow: isSelected ? '0 2px 8px rgba(124, 58, 237, 0.14)' : 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease',
                }}
              >
                {isSelected && <Check size={13} strokeWidth={2.5} />}
                <span>{vol}</span>
              </button>
            );
          })}
        </div>

        {/* Trade Lot & Margin Slab Summary Card */}
        <div className="zp-lot-estimator-card">
          <div className="zp-lot-estimator-meta">
            <div className="zp-lot-estimator-badges">
              <span
                className="zp-lot-tier-badge"
                style={{ color: activeTier.badgeColor, background: activeTier.badgeBg }}
              >
                <Tag size={11} />
                {activeTier.tierName}
              </span>
              <span className="zp-lot-perk-pill">
                <Sparkles size={11} />
                {activeTier.perk}
              </span>
            </div>
            <div className="zp-lot-estimator-val">
              {estimatedLotMrpValue ? (
                <>
                  Est. MRP Value: <strong>₹{estimatedLotMrpValue}</strong> &middot;{' '}
                </>
              ) : null}
              <span>Confidential PTR / PTS slab shared on enquiry</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              trackConversionEvent('open_wholesale_enquiry', { label: product.slug || product.name, volume: selectedVolume });
              onWholesaleEnquiry(selectedVolume);
            }}
            className="zp-lot-unlock-btn"
          >
            <IndianRupee size={12.5} />
            <span>Unlock {selectedVolume} Rate</span>
          </button>
        </div>
      </div>

      {/* 6. Commercial Action Buttons (Primary CTAs shown inline on desktop; pinned sticky bar covers them on <=768px) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="zp-product-action-buttons zp-hide-mobile-app">
          {/* Primary Prominent CTA: Wholesale / Bulk Purchase Enquiry */}
          <button
            type="button"
            onClick={() => onWholesaleEnquiry(selectedVolume)}
            className="btn btn-primary zp-product-action-btn-main"
            style={{
              borderRadius: '10px',
              padding: '13px 20px',
              fontSize: '14.5px',
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <Send size={16} />
            <span>Wholesale / Bulk Purchase Enquiry</span>
          </button>

          {/* Secondary Communication Option: 1-Click Direct WhatsApp Enquiry */}
          <button
            type="button"
            onClick={handleDirectWhatsApp}
            className="btn zp-product-action-btn-wa"
            title="Secondary quick communication via WhatsApp"
            style={{
              borderRadius: '10px',
              padding: '13px 18px',
              fontSize: '14px',
              fontWeight: 800,
              color: '#FFFFFF',
              borderColor: '#16A34A',
              background: 'linear-gradient(135deg, #25D366 0%, #16A34A 100%)',
              boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <WhatsAppIcon size={18} />
            <span>WhatsApp Enquiry</span>
          </button>
        </div>

        {/* Distinction Row: Stockist / Distributor vs Individual Product Enquiry + Dossier + Bulk Basket */}
        <div className="zp-pd-secondary-actions" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onStockistEnquiry}
            className="btn btn-secondary"
            style={{
              flex: '1 1 185px',
              borderRadius: '8px',
              padding: '9px 14px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#065F46',
              borderColor: '#A7F3D0',
              background: '#ECFDF5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <Award size={14} color="#059669" />
            <span>Stockist / Distributor Enquiry</span>
          </button>

          <button
            type="button"
            onClick={onIndividualEnquiry}
            className="btn btn-secondary"
            style={{
              flex: '1 1 175px',
              borderRadius: '8px',
              padding: '9px 14px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#334155',
              borderColor: '#CBD5E1',
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <Send size={13} />
            <span>Individual Product Enquiry</span>
          </button>

          {/* Product Visual Aid Studio Modal (A4 Monograph) */}
          <button
            type="button"
            onClick={() => {
              trackConversionEvent('open_visual_aid', { label: product.slug || product.name });
              setIsVisualAidOpen(true);
            }}
            className="btn btn-secondary zp-visual-aid-btn"
            style={{
              flex: '1 1 200px',
              borderRadius: '8px',
              padding: '9px 14px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: 'var(--zp-primary)',
              borderColor: '#DDD6FE',
              background: '#FAF5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <FileText size={14} />
            <span>Product Visual Aid</span>
            <span
              className="zp-hide-mobile-app"
              style={{
                background: '#EDE9FE',
                color: '#6D28D9',
                fontSize: '9.5px',
                fontWeight: 800,
                padding: '1px 6px',
                borderRadius: '4px',
              }}
            >
              A4 Monograph
            </span>
          </button>

          {/* Genuine Product Dossier PDF (Hidden when unavailable) */}
          {dossierAvailable && (
            <button
              type="button"
              onClick={handleOpenDossier}
              className="btn btn-secondary"
              style={{
                flex: '1 1 180px',
                borderRadius: '8px',
                padding: '9px 14px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#4338CA',
                borderColor: '#C7D2FE',
                background: '#EEF2FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Download size={14} />
              <span>View Product Dossier (PDF)</span>
            </button>
          )}

          {/* Bulk Quotation Selector */}
          {onToggleBulk && (
            <button
              type="button"
              onClick={onToggleBulk}
              className="btn btn-secondary"
              style={{
                flex: '1 1 175px',
                borderRadius: '8px',
                padding: '9px 14px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: isBulkSelected ? '#10B981' : '#475569',
                borderColor: isBulkSelected ? '#10B981' : '#CBD5E1',
                background: isBulkSelected ? '#F0FDF4' : '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {isBulkSelected ? <Check size={14} color="#10B981" /> : <PlusCircle size={14} />}
              <span>{isBulkSelected ? 'Added to Bulk List' : 'Add to Bulk Quotation'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 7. Trust Badges Strip (desktop only; keeps mobile product card ultra-clean) */}
      <div className="zp-trust-badges-strip zp-hide-mobile-app">
        {[
          { icon: <Truck size={16} color="var(--zp-primary)" />, label: 'Surat Distribution Hub' },
          { icon: <Award size={16} color="#059669" />, label: 'Stockist & Wholesale', border: true },
          { icon: <FileText size={16} color="#D97706" />, label: 'Product Dossier Ready' },
        ].map((b, idx) => (
          <div
            key={idx}
            className="zp-flex-col"
            style={{
              alignItems: 'center',
              gap: '3px',
              borderLeft: b.border ? '1px solid #E2E8F0' : 'none',
              borderRight: b.border ? '1px solid #E2E8F0' : 'none',
            }}
          >
            {b.icon}
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#334155' }}>{b.label}</span>
          </div>
        ))}
      </div>

      {/* 8. Specifications & Meta Details */}
      <div
        style={{
          borderTop: '1px solid #F1F5F9',
          paddingTop: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          fontSize: '12.5px',
          color: '#64748B',
        }}
      >
        <div>
          <strong style={{ color: '#334155' }}>Category:</strong> {categoryName}
        </div>
        <div>
          <strong style={{ color: '#334155' }}>Dosage &amp; Pack Size:</strong> {product.dosageForm || 'Dosage'} ({packDisplay})
        </div>
        {product.productCode && (
          <div>
            <strong style={{ color: '#334155' }}>Formulation SKU:</strong> {product.productCode}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
          <strong style={{ color: '#334155' }}>Share:</strong>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            style={{
              background: '#F0FDF4',
              border: '1px solid #86EFAC',
              color: '#15803D',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 10px',
              transition: 'all 0.15s ease',
            }}
            title="Share formulation details & link on WhatsApp"
          >
            <WhatsAppIcon size={13} />
            <span>Share on WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={handleShareClick}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--zp-primary)',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 6px',
            }}
          >
            <Share2 size={13} />
            <span>{copiedShare ? 'Link Copied!' : 'Copy Link'}</span>
          </button>
        </div>
      </div>

      {/* Product Scientific Visual Aid Studio Modal */}
      <VisualAidModal
        product={product}
        categoryName={categoryName}
        isOpen={isVisualAidOpen}
        onClose={() => setIsVisualAidOpen(false)}
      />
    </div>
  );
};
