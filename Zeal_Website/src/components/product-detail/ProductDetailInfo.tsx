import React, { useState } from 'react';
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
} from 'lucide-react';
import type { IProduct } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { buildDirect1ClickWhatsAppMessage } from '../../utils/whatsappMessageBuilder';
import {
  buildProductShareLines,
  getProductPackDisplay,
  getProductStockDisplay,
  hasProductDossier,
} from '../../utils/pharmaUtils';
import { getMediaUrl } from '../../utils/mediaUtils';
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

const VOLUME_OPTIONS = ['10 Packs', '50 Packs', '100 Packs', '250 Packs', '500 Packs', '1000+ Packs'];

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
        <RatingStars
          rating={product.averageRating}
          totalReviews={product.totalReviews}
          fallbackText="Quality-Focused Formulation"
          size={14}
        />
        {product.totalReviews && product.totalReviews > 0 ? (
          <span style={{ fontSize: '12px', color: '#64748B' }}>
            ({product.totalReviews} Verified Doctor Reviews)
          </span>
        ) : (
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

      {/* 3. Key Bullet Highlights (as seen in photo) */}
      <div
        className="zp-pd-highlights-box"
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
      </div>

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
          {VOLUME_OPTIONS.map((vol) => {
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
      </div>

      {/* 6. Commercial Action Buttons (Wholesale Primary + Stockist & Individual Options + WhatsApp Secondary) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="zp-product-action-buttons">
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
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              style={{ flexShrink: 0 }}
            >
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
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
            onClick={() => setIsVisualAidOpen(true)}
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

      {/* 7. Trust Badges Strip (matching photo under buttons) */}
      <div className="zp-trust-badges-strip">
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
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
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
