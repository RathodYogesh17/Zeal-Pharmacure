import React from 'react';
import type { IProduct } from '../../types';
import type { IVisualAidConfig } from './types';
import { VisualAidHero } from './VisualAidHero';
import { VisualAidGallery } from './VisualAidGallery';
import { VisualAidSpecifications } from './VisualAidSpecifications';
import { VisualAidIndications } from './VisualAidIndications';
import { VisualAidMechanismOfAction } from './VisualAidMechanismOfAction';
import { VisualAidDosage } from './VisualAidDosage';
import { VisualAidSafety } from './VisualAidSafety';
import { VisualAidRegulatory } from './VisualAidRegulatory';
import { VisualAidFooter } from './VisualAidFooter';

interface VisualAidDocumentProps {
  product: IProduct;
  config: IVisualAidConfig;
  categoryName: string;
  previewPage?: number; // 0 for all pages stacked, or 1..N for specific page
}

export const VisualAidDocument: React.FC<VisualAidDocumentProps> = ({
  product,
  config,
  categoryName,
  previewPage = 0,
}) => {
  // Determine page count dynamically based on content density
  const hasExtendedClinical = Boolean(
    config.customMoa ||
    config.customClinicalNotes ||
    (product.indications && product.indications.length > 3) ||
    (product.indicationTags && product.indicationTags.length > 4)
  );

  const totalPages = hasExtendedClinical ? 3 : 2;

  return (
    <div className="zp-va-document-wrapper">
      {/* =========================================================================
          PAGE 1: BRAND IDENTITY, 3D PACKSHOT HERO & PRODUCT GALLERY
          ========================================================================= */}
      {(previewPage === 0 || previewPage === 1) && (
        <div className="zp-a4-page" id="zp-va-page-1">
          <div>
            <VisualAidHero
              product={product}
              config={config}
              categoryName={categoryName}
            />

            {config.showAngleGallery && (
              <VisualAidGallery product={product} />
            )}

            {!hasExtendedClinical && (
              <VisualAidSpecifications
                product={product}
                config={config}
                categoryName={categoryName}
              />
            )}
          </div>

          <VisualAidFooter
            config={config}
            currentPage={1}
            totalPages={totalPages}
          />
        </div>
      )}

      {/* =========================================================================
          PAGE 2 (EXTENDED 3-PAGE FLOW): SPECIFICATIONS & APPROVED INDICATIONS
          OR (COMPACT 2-PAGE FLOW): INDICATIONS, DOSAGE & SAFETY
          ========================================================================= */}
      {(previewPage === 0 || previewPage === 2) && (
        <div className="zp-a4-page" id="zp-va-page-2">
          <div>
            {hasExtendedClinical ? (
              <>
                <VisualAidSpecifications
                  product={product}
                  config={config}
                  categoryName={categoryName}
                />
                <VisualAidIndications
                  product={product}
                  config={config}
                />
                <VisualAidMechanismOfAction config={config} />
              </>
            ) : (
              <>
                <VisualAidIndications
                  product={product}
                  config={config}
                />
                <VisualAidDosage
                  product={product}
                  config={config}
                />
                {config.showSafetyMatrix && (
                  <VisualAidSafety
                    product={product}
                    config={config}
                  />
                )}
                <VisualAidRegulatory product={product} />
              </>
            )}
          </div>

          <VisualAidFooter
            config={config}
            currentPage={2}
            totalPages={totalPages}
          />
        </div>
      )}

      {/* =========================================================================
          PAGE 3 (EXTENDED FLOW ONLY): DOSAGE, SAFETY MATRIX & REGULATORY STATUTORY
          ========================================================================= */}
      {hasExtendedClinical && (previewPage === 0 || previewPage === 3) && (
        <div className="zp-a4-page" id="zp-va-page-3">
          <div>
            <VisualAidDosage
              product={product}
              config={config}
            />

            {config.showSafetyMatrix && (
              <VisualAidSafety
                product={product}
                config={config}
              />
            )}

            <VisualAidRegulatory product={product} />
          </div>

          <VisualAidFooter
            config={config}
            currentPage={3}
            totalPages={totalPages}
          />
        </div>
      )}
    </div>
  );
};
