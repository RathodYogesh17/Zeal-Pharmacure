import React, { useEffect, useState } from "react";
import { Send, ChevronUp, ChevronDown, X } from "lucide-react";
import type { IProduct } from "../../types";

export interface BulkEnquiryFloatingBarProps {
  selectedProducts?: IProduct[];
  selectedCount?: number;
  quantities?: Record<string, number>;
  onQuantityChange?: (productId: string, qty: number) => void;
  onRemoveProduct?: (productId: string) => void;
  onOpenModal: () => void;
  onClearAll: () => void;
}

export const BulkEnquiryFloatingBar: React.FC<BulkEnquiryFloatingBarProps> = ({
  selectedProducts = [],
  selectedCount,
  quantities = {},
  onQuantityChange,
  onRemoveProduct,
  onOpenModal,
  onClearAll,
}) => {
  const [expanded, setExpanded] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth > 768 : true
  );
  const count = selectedProducts.length > 0 ? selectedProducts.length : selectedCount || 0;

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.classList.toggle("zp-bulk-dock-active", count > 0);
    return () => {
      document.body.classList.remove("zp-bulk-dock-active");
    };
  }, [count]);

  if (count === 0) return null;

  return (
    <div className="zp-floating-dock-wrap">
      {expanded && selectedProducts.length > 0 && (
        <div className="zp-feb-drawer">
          <div className="zp-feb-drawer-header">
            <span>Selected Products &amp; Required Quantities</span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="zp-feb-collapse-btn"
              aria-label="Collapse selected product list"
            >
              <ChevronDown size={14} />
              <span>Minimize</span>
            </button>
          </div>
          <div className="zp-feb-drawer-list">
            {selectedProducts.map((p) => {
              const qty = quantities[p._id] || 100;
              return (
                <div key={p._id} className="zp-feb-item-chip">
                  <span className="zp-feb-item-name" title={p.name}>
                    {p.name}
                  </span>
                  {onQuantityChange && (
                    <label className="zp-feb-qty-wrap">
                      <span>Qty:</span>
                      <input
                        type="number"
                        min={1}
                        value={qty}
                        aria-label={`Quantity for ${p.name}`}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value, 10);
                          onQuantityChange(p._id, Number.isNaN(parsed) || parsed < 1 ? 1 : parsed);
                        }}
                        className="zp-feb-qty-input"
                      />
                    </label>
                  )}
                  {onRemoveProduct && (
                    <button
                      type="button"
                      onClick={() => onRemoveProduct(p._id)}
                      className="zp-feb-remove-item"
                      title={`Remove ${p.name}`}
                      aria-label={`Remove ${p.name}`}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="zp-floating-dock">
        <div className="zp-feb-left">
          <div className="zp-feb-count-badge">{count}</div>
          <span className="zp-feb-count-label">
            <span className="zp-desktop-label">{count === 1 ? "Product Selected" : "Products Selected"}</span>
            <span className="zp-mobile-label">{count === 1 ? "Selected" : "Items"}</span>
          </span>
          {selectedProducts.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="zp-feb-toggle-btn"
            >
              {expanded ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
              <span className="zp-desktop-label">{expanded ? "Hide List" : "Edit Qty"}</span>
              <span className="zp-mobile-label">{expanded ? "Hide" : "Qty"}</span>
            </button>
          )}
        </div>
        <div className="zp-feb-right">
          <button type="button" onClick={onOpenModal} className="zp-feb-enquire-btn">
            <Send size={12} />
            <span className="zp-desktop-label">Proceed to Bulk Enquiry</span>
            <span className="zp-mobile-label">Bulk Enquire</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="zp-feb-clear-btn"
            aria-label="Clear selected products"
            title="Clear selected products"
          >
            <X size={13} className="zp-mobile-label" />
            <span className="zp-desktop-label">Clear All</span>
          </button>
        </div>
      </div>
    </div>
  );
};
