import React from 'react';

export interface CategoryQuickOption {
  value: string;
  label: string;
  count?: number;
}

export interface CategoryQuickPillsBarProps {
  options: CategoryQuickOption[];
  selectedValue: string;
  onSelect: (slug: string) => void;
}

/**
 * Horizontal swipeable category filter pills shown on mobile/tablet (<= 768px)
 * so users can switch therapeutic categories with one thumb without opening dropdowns.
 */
export const CategoryQuickPillsBar: React.FC<CategoryQuickPillsBarProps> = ({
  options,
  selectedValue,
  onSelect,
}) => {
  if (!options || options.length === 0) return null;

  const normalizedSelected = (selectedValue || 'ALL').toLowerCase().trim();

  return (
    <div className="zp-cat-pills-wrap" aria-label="Quick Therapeutic Category Filter">
      <div className="zp-hscroll-row zp-cat-pills-row" role="tablist">
        {options.map((opt) => {
          const isActive =
            opt.value.toLowerCase().trim() === normalizedSelected ||
            opt.label.toLowerCase().trim() === normalizedSelected;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(opt.value)}
              className={`zp-cat-pill ${isActive ? 'is-active' : ''}`}
            >
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && opt.count > 0 && (
                <span className="zp-cat-pill-count">{opt.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
