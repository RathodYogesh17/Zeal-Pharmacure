import React, { useState } from 'react';
import { FileText, Send, CheckSquare, Square, ArrowRight, Share2 } from 'lucide-react';
import type { IProduct } from '../../types';
import { getOptimizedProductImageUrl } from '../../utils/mediaUtils';
import {
  getDosageFormDetails,
  getProductPackDisplay,
  getProductStockDisplay,
  getProductTherapeuticCategoryLabel,
  hasProductDossier,
  shareProductCatalogLink,
} from '../../utils/pharmaUtils';
import { buildProductImageAltText } from '../../utils/productSeoRules.js';

export interface ProductCardProps {
  product: IProduct;
  onEnquire: (p: IProduct) => void;
  onViewDossier: (p: IProduct) => void;
  onViewDetails?: (p: IProduct) => void;
  isBulkSelected?: boolean;
  onToggleBulk?: (p: IProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onEnquire,
  onViewDossier,
  onViewDetails,
  isBulkSelected = false,
  onToggleBulk,
}) => {
  const [imageError, setImageError] = useState(false);
  const dosageConfig = getDosageFormDetails(product.dosageForm);
  const DosageIcon = dosageConfig.icon;
  const hasValidImage = Boolean(product.featuredImage && !imageError);
  const stockInfo = getProductStockDisplay(product.availabilityStatus);
  const packDisplay = getProductPackDisplay(product.packaging, product.packSize);
  const categoryLabel = getProductTherapeuticCategoryLabel(product);
  const hasDossier = hasProductDossier(product);
  const openDetails = onViewDetails || onViewDossier;

  return (
    <div className={`zp-product-card ${isBulkSelected ? 'is-selected' : ''}`}>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Top Badges & Bulk Checkbox */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: '26px',
          marginBottom: '10px',
          gap: '6px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span className="zp-badge-purple" style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {product.dosageForm || 'Formulation'}
            </span>

            {product.prescriptionType && (
              <span className="zp-badge-green zp-hide-mobile-app">
                {product.prescriptionType}
              </span>
            )}
          </div>

          {onToggleBulk && (
            <button
              type="button"
              onClick={() => onToggleBulk(product)}
              title={isBulkSelected ? 'Remove from Bulk Enquiry' : 'Select for Bulk Enquiry'}
              style={{
                background: isBulkSelected ? '#F5F3FF' : 'none',
                border: isBulkSelected ? '1px solid #DDD6FE' : '1px solid transparent',
                cursor: 'pointer',
                color: isBulkSelected ? 'var(--zp-primary)' : '#94A3B8',
                padding: '3px 6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                fontWeight: 700,
                borderRadius: '6px',
                transition: 'all 0.15s ease',
                flexShrink: 0,
              }}
            >
              {isBulkSelected ? <CheckSquare size={15} color="var(--zp-primary)" /> : <Square size={15} color="#94A3B8" />}
              <span style={{ fontSize: '11px', color: isBulkSelected ? 'var(--zp-primary)' : 'var(--zp-text-muted)' }}>Bulk</span>
            </button>
          )}
        </div>

        {/* Product Visual Box */}
        <div
          onClick={() => openDetails(product)}
          className="zp-product-img-box"
          title={`View details for ${product.name}`}
        >
          <button
            type="button"
            className="zp-product-share-btn"
            onClick={(e) => {
              e.stopPropagation();
              void shareProductCatalogLink(product);
            }}
            aria-label={`Share ${product.name} on WhatsApp`}
            title="Share product details & link"
          >
            <Share2 size={13} strokeWidth={2.2} />
          </button>
          {hasValidImage ? (
            <img
              src={getOptimizedProductImageUrl(product.featuredImage, 'card')}
              alt={buildProductImageAltText(product, categoryLabel)}
              onError={() => setImageError(true)}
              loading="lazy"
              decoding="async"
              style={{ imageRendering: '-webkit-optimize-contrast' }}
            />
          ) : (
            <div className="zp-product-placeholder">
              <div
                className="zp-product-placeholder-icon-wrap"
                style={{
                  background: dosageConfig.badgeBg,
                  borderColor: dosageConfig.badgeBorder,
                }}
              >
                <DosageIcon size={26} style={{ color: dosageConfig.badgeColor }} />
              </div>
              <span
                className="zp-product-placeholder-label"
                style={{
                  color: dosageConfig.badgeColor,
                  background: dosageConfig.badgeBg,
                  borderColor: dosageConfig.badgeBorder,
                }}
              >
                {product.dosageForm || dosageConfig.name}
              </span>
              <span className="zp-product-placeholder-sub">
                {product.availabilityStatus === 'OUT_OF_STOCK'
                  ? 'STOCK ARRIVING SOON'
                  : 'PACKSHOT UPDATING'}
              </span>
            </div>
          )}
        </div>

        {/* Therapeutic Category */}
        {categoryLabel && (
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--zp-primary)',
              marginBottom: '4px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={categoryLabel}
          >
            {categoryLabel}
          </div>
        )}

        {/* Product Brand Name */}
        <h4
          onClick={() => openDetails(product)}
          className="zp-product-title"
          title={product.name}
        >
          {product.name}
        </h4>

        {/* Clinical Composition / Salt description + View Details option */}
        <p className="zp-product-comp" title={product.composition || product.genericName || ''}>
          {product.composition || product.genericName || 'Active Pharmaceutical Formulation'}
        </p>

        <div className="zp-product-details-wrap zp-hide-mobile-app" style={{ marginBottom: '10px' }}>
          <button
            type="button"
            onClick={() => openDetails(product)}
            className="zp-product-details-link"
          >
            <span>View Details</span>
            <ArrowRight size={12} />
          </button>
        </div>

        {/* Product MRP */}
        <div className="zp-product-mrp-row" style={{ marginTop: 'auto' }}>
          <span className="zp-product-mrp-text">
            <span className="zp-product-mrp-label">MRP:</span>{' '}
            {product.mrp !== undefined && product.mrp !== null
              ? `₹${product.mrp.toLocaleString('en-IN')}`
              : 'On Request'}
          </span>
          <span className="zp-product-inline-pack" title={packDisplay}>
            {packDisplay}
          </span>
        </div>

        {/* Packaging Specification & Real Stock Status row */}
        <div className="zp-product-pack-row">
          <span
            className="zp-product-pack-text"
            title={packDisplay}
            style={{
              color: '#334155',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '58%',
            }}
          >
            {packDisplay}
          </span>
          <span
            className="zp-product-stock-pill"
            style={{
              color: stockInfo.textColor,
              background: stockInfo.badgeBg,
              border: `1px solid ${stockInfo.badgeBorder}`,
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '10.5px',
              fontWeight: 800,
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: stockInfo.dotColor,
              }}
            />
            {stockInfo.label}
          </span>
        </div>
      </div>

      {/* Action Buttons: "Dossier" (when available) & "Enquire Now" */}
      <div
        className="zp-product-actions-row"
        style={{ gridTemplateColumns: hasDossier ? '1fr 1.15fr' : '1fr' }}
      >
        {hasDossier && (
          <button
            type="button"
            onClick={() => onViewDossier(product)}
            className="zp-btn-secondary"
            title={`Open ${product.name} dossier PDF`}
          >
            <FileText size={13} />
            <span>Dossier</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onEnquire(product)}
          className="zp-btn-primary"
        >
          <Send size={12} />
          <span>Enquire Now</span>
        </button>
      </div>
    </div>
  );
};
