import React from 'react';
import type { IProduct } from '../../types';
import type { IVisualAidConfig } from './types';
import { VisualAidHero, VisualAidMasterHeader } from './VisualAidHero';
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
  // Check if product has valid extra packaging angle images
  const galleryItems = Array.isArray(product.mediaGallery)
    ? product.mediaGallery.filter((item) => {
      if (!item) return false;
      const url = typeof item === 'string' ? item : item?.url;
      return typeof url === 'string' && url.trim().length > 0;
    })
    : [];

  const hasGallery = config.showAngleGallery && galleryItems.length > 0;
  const hasExtendedClinical = Boolean(
    config.customMoa ||
    config.customClinicalNotes ||
    (Array.isArray(product.indications) && product.indications.length > 3)
  );

  // Auto page calculation:
  // If explicitly 'single' => 1 page
  // If explicitly 'multi' => 2 pages
  // If 'auto':
  //   - If has extra packaging gallery angles OR extended clinical essays => 2 pages (Page 1 has gallery, Page 2 has clinical monograph)
  //   - Otherwise standard formulation with no gallery => 1 master page (fits completely on 1 page without blank voids)
  const totalPages = config.pageLayout === 'single'
    ? 1
    : config.pageLayout === 'multi'
      ? 2
      : (hasGallery || hasExtendedClinical)
        ? 2
        : 1;

  return (
    <div className="zp-va-document-wrapper">
      {/* =========================================================================
          PAGE 1: MASTER BRAND HEADER, 3D PACKSHOT SHOWCASE, (GALLERY), SPECIFICATIONS
          + (IF 1-PAGE: APPROVED INDICATIONS, DOSAGE & SAFETY PROFILE)
          ========================================================================= */}
      {(previewPage === 0 || previewPage === 1) && (
        <div className="zp-a4-page" id="zp-va-page-1">
          <div style={{ display: 'flex', flexDirection: 'column', gap: totalPages === 1 ? '10px' : '14px' }}>
            <VisualAidHero
              product={product}
              config={config}
              categoryName={categoryName}
            />

            {hasGallery && (
              <VisualAidGallery product={product} config={config} />
            )}

            <VisualAidSpecifications
              product={product}
              config={config}
              categoryName={categoryName}
            />

            {/* If Auto-Fit 1-page dossier, include Indications, Dosage, and Safety directly on Page 1 */}
            {totalPages === 1 && (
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
            currentPage={1}
            totalPages={totalPages}
          />
        </div>
      )}

      {/* =========================================================================
          PAGE 2 (MULTI-PAGE ONLY): MASTER BRAND HEADER, CLINICAL INDICATIONS, DOSAGE & SAFETY
          ========================================================================= */}
      {totalPages > 1 && (previewPage === 0 || previewPage === 2) && (
        <div className="zp-a4-page" id="zp-va-page-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Same Master Corporate Header without repeating the large product banner */}
            <VisualAidMasterHeader
              product={product}
              config={config}
              categoryName={categoryName}
              showBanner={false}
            />

            <VisualAidIndications
              product={product}
              config={config}
            />

            <VisualAidMechanismOfAction config={config} />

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
            currentPage={2}
            totalPages={totalPages}
          />
        </div>
      )}
    </div>
  );
};
