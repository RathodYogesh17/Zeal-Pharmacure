import React, { useState } from "react";
import { Pill, FileText, Send, CheckSquare, Square, ArrowRight } from "lucide-react";
import type { IProduct } from "../../types";
import { getOptimizedProductImageUrl } from "../../utils/mediaUtils";
import {
  getProductPackDisplay,
  getProductStockDisplay,
  getProductTherapeuticCategoryLabel,
  hasProductDossier,
} from "../../utils/pharmaUtils";

export interface ProductListItemProps {
  product: IProduct;
  onEnquire: (p: IProduct) => void;
  onViewDossier: (p: IProduct) => void;
  onViewDetails?: (p: IProduct) => void;
  isBulkSelected?: boolean;
  onToggleBulk?: (p: IProduct) => void;
}

export const ProductListItem: React.FC<ProductListItemProps> = ({
  product,
  onEnquire,
  onViewDossier,
  onViewDetails,
  isBulkSelected = false,
  onToggleBulk,
}) => {
  const [imageError, setImageError] = useState(false);
  const hasValidImage = Boolean(product.featuredImage && !imageError);
  const stockInfo = getProductStockDisplay(product.availabilityStatus);
  const packDisplay = getProductPackDisplay(product.packaging, product.packSize);
  const categoryLabel = getProductTherapeuticCategoryLabel(product);
  const hasDossier = hasProductDossier(product);
  const openDetails = onViewDetails || onViewDossier;

  return (
    <div className={`zp-pli-wrapper${isBulkSelected ? " selected" : ""}`}>
      <div className="zp-pli-left">
        <div
          className="zp-pli-img-box"
          onClick={() => openDetails(product)}
          style={{ cursor: "pointer" }}
          title={`View details for ${product.name}`}
        >
          {hasValidImage ? (
            <img
              src={getOptimizedProductImageUrl(product.featuredImage, "card")}
              alt={product.name}
              className="zp-pli-img"
              onError={() => setImageError(true)}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <Pill size={32} className="zp-pli-pill-icon" />
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="zp-pli-badge-row">
            <span className="zp-badge-purple">{product.dosageForm || "Formulation"}</span>
            {categoryLabel && (
              <span className="zp-badge-blue">{categoryLabel}</span>
            )}
            {product.prescriptionType && (
              <span className="zp-badge-green">{product.prescriptionType}</span>
            )}
            <span
              className="zp-pli-ready"
              style={{
                color: stockInfo.textColor,
                background: stockInfo.badgeBg,
                border: `1px solid ${stockInfo.badgeBorder}`,
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: stockInfo.dotColor,
                }}
              />
              {stockInfo.label}
            </span>
          </div>
          <h4 onClick={() => openDetails(product)} className="zp-pli-title">
            {product.name}
          </h4>
          {product.genericName && <p className="zp-pli-generic">{product.genericName}</p>}
          <p className="zp-pli-comp">{product.composition}</p>
        </div>
      </div>

      <div className="zp-pli-right">
        <span className="zp-pli-pack-label">
          {packDisplay}
          {product.mrp !== undefined && product.mrp !== null
            ? ` • MRP ₹${product.mrp.toLocaleString("en-IN")}`
            : ""}
        </span>

        {onToggleBulk && (
          <button
            type="button"
            onClick={() => onToggleBulk(product)}
            className={`zp-pli-bulk-btn${isBulkSelected ? " selected" : ""}`}
          >
            {isBulkSelected ? <CheckSquare size={15} color="var(--zp-primary)" /> : <Square size={15} />}
            <span>Bulk Order</span>
          </button>
        )}

        <button type="button" onClick={() => openDetails(product)} className="zp-btn-secondary">
          <span>View Details</span>
          <ArrowRight size={13} />
        </button>

        {hasDossier && (
          <button type="button" onClick={() => onViewDossier(product)} className="zp-btn-secondary">
            <FileText size={13} />
            <span>Dossier</span>
          </button>
        )}

        <button type="button" onClick={() => onEnquire(product)} className="zp-btn-primary">
          <Send size={13} />
          <span>Enquire Now</span>
        </button>
      </div>
    </div>
  );
};
