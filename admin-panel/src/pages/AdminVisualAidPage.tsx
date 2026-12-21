import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  FileText,
  Printer,
  Eye,
  Sparkles,
  Palette,
  Sliders,
  Check,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Package,
  Layers,
  ArrowLeft,
  Loader2,
  Info,
  ExternalLink,
} from 'lucide-react';
import { productService } from '../api/productService';
import type { IProduct } from '../types';
import {
  VisualAidDocument,
  type IVisualAidConfig,
  type VisualAidTheme,
  VISUAL_AID_THEMES,
} from '../components/visual-aid';
import '../components/visual-aid/VisualAidStyles.css';

export const AdminVisualAidPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProductId = searchParams.get('productId') || '';

  const [products, setProducts] = useState<IProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Studio Customization State (Strictly Local - Zero DB Writes)
  const [config, setConfig] = useState<IVisualAidConfig>({
    theme: 'purple',
    showMrp: true,
    showRatings: true,
    showAngleGallery: true,
    showSafetyMatrix: true,
    showDosageTimeline: true,
    customClinicalNotes: '',
    customMoa: '',
    targetAudience: 'HCP',
  });

  // Responsive viewport & auto-fit A4 zoom
  const [isMobileStudio, setIsMobileStudio] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 960 : false
  );
  const [mobileStudioTab, setMobileStudioTab] = useState<'preview' | 'controls'>('preview');
  const [zoomScale, setZoomScale] = useState<number>(() => {
    if (typeof window === 'undefined') return 0.85;
    if (window.innerWidth <= 960) {
      const availW = Math.max(240, window.innerWidth - 36);
      return Number(Math.min(0.9, Math.max(0.32, availW / 794)).toFixed(3));
    }
    return 0.85;
  });
  const [activePreviewPage, setActivePreviewPage] = useState<number>(0); // 0 = all pages

  const computeAutoFitScale = () => {
    if (typeof window === 'undefined') return 0.85;
    if (window.innerWidth <= 960) {
      const availW = Math.max(240, window.innerWidth - 36);
      return Number(Math.min(0.9, Math.max(0.32, availW / 794)).toFixed(3));
    }
    return 0.85;
  };

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 960;
      setIsMobileStudio(mobile);
      if (mobile) {
        setZoomScale(computeAutoFitScale());
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. Fetch available products from MongoDB
  useEffect(() => {
    let isMounted = true;
    const fetchCatalog = async () => {
      setLoadingList(true);
      try {
        const res = await productService.getProducts({ limit: 120 });
        if (isMounted && res?.products) {
          setProducts(res.products);

          // If URL param specified a product, select it immediately
          if (initialProductId) {
            const matched = res.products.find(
              (p) => p._id === initialProductId || p.slug === initialProductId
            );
            if (matched) {
              loadFullProduct(matched._id || matched.slug);
            } else {
              loadFullProduct(initialProductId);
            }
          } else if (res.products.length > 0) {
            loadFullProduct(res.products[0]._id || res.products[0].slug);
          }
        }
      } catch (err) {
        console.warn('Failed to load products for Visual Aid Studio:', err);
      } finally {
        if (isMounted) setLoadingList(false);
      }
    };

    fetchCatalog();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Load complete product dossier with populated references
  const loadFullProduct = async (idOrSlug: string) => {
    setLoadingProduct(true);
    try {
      const full = await productService.adminGetProductById(idOrSlug);
      if (full) {
        setSelectedProduct(full);
        setSearchParams({ productId: full._id || full.slug });
      }
    } catch (err) {
      console.warn('Failed to fetch full product dossier:', err);
    } finally {
      setLoadingProduct(false);
    }
  };

  const handleSelectProduct = (p: IProduct) => {
    loadFullProduct(p._id || p.slug);
  };

  // Filter products by search term in dropdown
  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return products;
    const q = searchTerm.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.genericName && p.genericName.toLowerCase().includes(q)) ||
        (p.composition && p.composition.toLowerCase().includes(q))
    );
  }, [products, searchTerm]);

  const categoryName = useMemo(() => {
    if (!selectedProduct) return 'Therapeutic Formulation';
    if (typeof selectedProduct.category === 'object' && selectedProduct.category?.name) {
      return selectedProduct.category.name;
    }
    return selectedProduct.subCategoryName || selectedProduct.therapeuticClass || 'Formulation Range';
  }, [selectedProduct]);

  const handlePrint = () => {
    const prev = activePreviewPage;
    if (prev !== 0) {
      setActivePreviewPage(0);
      setTimeout(() => {
        window.print();
        setTimeout(() => setActivePreviewPage(prev), 500);
      }, 150);
    } else {
      window.print();
    }
  };

  const currentTheme = VISUAL_AID_THEMES[config.theme];

  const hasAnglePhotos = Boolean(
    config.showAngleGallery &&
    Array.isArray(selectedProduct?.mediaGallery) &&
    selectedProduct.mediaGallery.filter((m) => Boolean(typeof m === 'string' ? m.trim() : m?.url)).length >= 2
  );
  const hasClinicalEssays = Boolean(config.customMoa || config.customClinicalNotes);
  const indicationsCount =
    (Array.isArray(selectedProduct?.indications) ? selectedProduct.indications.length : 0) +
    (Array.isArray(selectedProduct?.indicationTags) ? selectedProduct.indicationTags.length : 0);
  const isSinglePageForced = config.pageLayout === 'single';
  const totalPages = isSinglePageForced ? 1 : 2;

  const hasGalleryAngles = Boolean(
    config.showAngleGallery &&
    Array.isArray(selectedProduct?.mediaGallery) &&
    selectedProduct.mediaGallery.filter((m) => Boolean(typeof m === 'string' ? m.trim() : m?.url)).length > 0
  );
  const docTotalPages = config.pageLayout === 'single'
    ? 1
    : config.pageLayout === 'multi'
    ? 2
    : (hasGalleryAngles || hasClinicalEssays)
    ? 2
    : 1;
  const renderedPageCount =
    activePreviewPage === 0 ? docTotalPages : 1;

  // Exact pixel footprint of A4 (210mm x 297mm = 793.7px x 1122.5px) at current zoomScale
  const A4_PX_W = 794;
  const A4_PX_H = 1123;
  const scaledW = Math.round(A4_PX_W * zoomScale);
  const scaledH = Math.round((A4_PX_H * renderedPageCount + (renderedPageCount > 1 ? 32 : 0)) * zoomScale);

  return (
    <div className="zp-va-studio-shell">
      {/* =========================================================================
          TOP TOOLBAR: CONTROLS & ACTIONS
          ========================================================================= */}
      <div className="no-print zp-va-toolbar">
        <div className="zp-va-toolbar-left">
          <Link to="/admin/products" className="zp-va-back-btn">
            <ArrowLeft size={14} />
            <span>Products</span>
          </Link>

          <div className="zp-va-toolbar-divider" />

          <div className="zp-va-brand-title">
            <span
              style={{
                width: '9px',
                height: '9px',
                borderRadius: '50%',
                background: currentTheme.primary,
                flexShrink: 0,
              }}
            />
            <h2>Visual Aid Studio</h2>
            <span className="zp-va-mnc-pill">MNC Detailing Engine</span>
          </div>
        </div>

        {/* Action Buttons: Print, Page Switcher, Zoom */}
        <div className="zp-va-toolbar-actions">
          {/* Zoom Controls */}
          <div className="zp-va-pill-group">
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Number(Math.max(0.28, prev - 0.08).toFixed(3)))}
              className="zp-va-icon-btn"
              title="Zoom Out"
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(computeAutoFitScale())}
              className="zp-va-zoom-readout"
              title="Fit to Screen"
            >
              {Math.round(zoomScale * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Number(Math.min(1.3, prev + 0.08).toFixed(3)))}
              className="zp-va-icon-btn"
              title="Zoom In"
            >
              <ZoomIn size={14} />
            </button>
          </div>

          {/* Page Switcher */}
          <div className="zp-va-pill-group zp-va-page-tabs">
            {totalPages === 1 ? (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '4px 10px',
                  color: currentTheme.primary,
                  background: '#FFFFFF',
                  borderRadius: '6px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  whiteSpace: 'nowrap',
                }}
              >
                1-Page Master
              </span>
            ) : (
              [
                { id: 0, label: 'All' },
                { id: 1, label: 'Page 1' },
                { id: 2, label: 'Page 2' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePreviewPage(p.id)}
                  className={`zp-va-page-btn ${activePreviewPage === p.id ? 'active' : ''}`}
                >
                  {p.label}
                </button>
              ))
            )}
          </div>

          {/* Direct Print A4 / Save as PDF */}
          <button
            type="button"
            onClick={handlePrint}
            className="zp-va-print-btn"
            title="Saves as high-resolution vector PDF using Chrome's native engine"
            style={{
              background: currentTheme.primary,
              boxShadow: `0 2px 8px ${currentTheme.primary}40`,
            }}
          >
            <Printer size={15} />
            <span>Save PDF / Print</span>
          </button>
        </div>

        {/* Mobile Mode Switcher (Live A4 Preview vs Customize Studio) */}
        <div className="zp-va-mobile-switcher" role="tablist" aria-label="Visual Aid View Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mobileStudioTab === 'preview'}
            onClick={() => setMobileStudioTab('preview')}
            className={`zp-va-mobile-tab ${mobileStudioTab === 'preview' ? 'active' : ''}`}
            style={mobileStudioTab === 'preview' ? { background: currentTheme.primary, color: '#FFFFFF' } : undefined}
          >
            <Eye size={14} />
            <span>Live A4 Preview</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileStudioTab === 'controls'}
            onClick={() => setMobileStudioTab('controls')}
            className={`zp-va-mobile-tab ${mobileStudioTab === 'controls' ? 'active' : ''}`}
            style={mobileStudioTab === 'controls' ? { background: currentTheme.primary, color: '#FFFFFF' } : undefined}
          >
            <Sliders size={14} />
            <span>Customize ({selectedProduct?.name ? selectedProduct.name.slice(0, 12) : 'Setup'})</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          MAIN 2-COLUMN WORKSPACE: LEFT CONTROLS + RIGHT A4 LIVE CANVAS
          ========================================================================= */}
      <div className="zp-va-workspace">
        {/* LEFT COLUMN: STUDIO CUSTOMIZER CONTROLS */}
        <div
          className={`no-print zp-va-sidebar-controls ${isMobileStudio && mobileStudioTab !== 'controls' ? 'zp-va-mobile-hidden' : ''}`}
        >
          {/* 1. PRODUCT SELECTOR (from MongoDB) */}
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, textTransform: 'uppercase', color: '#475569', marginBottom: '6px' }}>
              1. Select Formulation (MongoDB):
            </label>
            <input
              type="text"
              placeholder="Search by formulation or salt..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                fontSize: '12.5px',
                borderRadius: '8px',
                border: '1.5px solid #CBD5E1',
                marginBottom: '8px',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />

            <div
              style={{
                maxHeight: '160px',
                overflowY: 'auto',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                background: '#F8FAFC',
              }}
            >
              {loadingList ? (
                <div style={{ padding: '14px', textAlign: 'center', fontSize: '12px', color: '#64748B' }}>
                  <Loader2 size={16} className="animate-spin" style={{ margin: '0 auto 6px' }} />
                  <span>Loading formulations...</span>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div style={{ padding: '14px', textAlign: 'center', fontSize: '12px', color: '#64748B' }}>
                  No formulations found.
                </div>
              ) : (
                filteredProducts.map((p) => {
                  const isSelected = selectedProduct?._id === p._id;
                  return (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => handleSelectProduct(p)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '8px 12px',
                        border: 'none',
                        borderBottom: '1px solid #F1F5F9',
                        background: isSelected ? '#EDE9FE' : 'transparent',
                        color: isSelected ? '#6828DC' : '#1E293B',
                        fontWeight: isSelected ? 800 : 600,
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.name}
                      </span>
                      {isSelected && <Check size={14} style={{ color: '#6828DC' }} />}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* 2. THEME PALETTE SELECTOR */}
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, textTransform: 'uppercase', color: '#475569', marginBottom: '8px' }}>
              2. Clinical Color Theme:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {(
                [
                  { id: 'purple', label: 'Zeal Purple', color: '#6828DC' },
                  { id: 'navy', label: 'Royal Navy', color: '#1E3A8A' },
                  { id: 'teal', label: 'Ocean Teal', color: '#115E59' },
                  { id: 'emerald', label: 'Clinical Emerald', color: '#065F46' },
                ] as const
              ).map((t) => {
                const isActive = config.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, theme: t.id }))}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: isActive ? `2px solid ${t.color}` : '1.5px solid #E2E8F0',
                      background: isActive ? '#F8FAFC' : '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#1E293B',
                    }}
                  >
                    <span style={{ width: '14px', height: '14px', borderRadius: '4px', background: t.color }} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Page Layout Mode Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, textTransform: 'uppercase', color: '#475569', marginBottom: '8px' }}>
              Page Layout Mode:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
              {[
                { id: 'auto', label: 'Auto (Fit 1 Page)' },
                { id: 'single', label: '1 Page Only' },
                { id: 'multi', label: '2 Pages' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, pageLayout: opt.id as any }))}
                  style={{
                    padding: '7px 4px',
                    borderRadius: '6px',
                    border: (config.pageLayout || 'auto') === opt.id ? `2px solid ${currentTheme.primary}` : '1.5px solid #E2E8F0',
                    background: (config.pageLayout || 'auto') === opt.id ? currentTheme.primaryLight : '#FFFFFF',
                    color: (config.pageLayout || 'auto') === opt.id ? currentTheme.primary : '#475569',
                    fontSize: '10px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. SECTION VISIBILITY TOGGLES */}
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, textTransform: 'uppercase', color: '#475569', marginBottom: '8px' }}>
              3. Visual Aid Display Toggles:
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { key: 'showMrp', label: 'Show MRP on Header' },
                { key: 'showAngleGallery', label: 'Show Packshot Gallery Angles' },
                { key: 'showSafetyMatrix', label: 'Show Clinical Safety Monograph' },
                { key: 'showRatings', label: 'Show Doctor Review Certification' },
              ].map((item) => {
                const isChecked = Boolean(config[item.key as keyof IVisualAidConfig]);
                return (
                  <label
                    key={item.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#334155',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      style={{ width: '15px', height: '15px', accentColor: '#6828DC', cursor: 'pointer' }}
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 4. OPTIONAL VERIFIED CLINICAL NOTES (Local State - Zero DB Mutation) */}
          <div>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, textTransform: 'uppercase', color: '#475569', marginBottom: '4px' }}>
              4. Optional Mechanism / Efficacy Note:
            </label>
            <div style={{ fontSize: '10px', color: '#64748B', marginBottom: '6px' }}>
              Verified medical notes for this print session (does not alter database):
            </div>
            <textarea
              rows={3}
              placeholder="e.g. Dual-action cellular stability with rapid gastric disintegration profile..."
              value={config.customClinicalNotes || ''}
              onChange={(e) => setConfig((prev) => ({ ...prev, customClinicalNotes: e.target.value }))}
              style={{
                width: '100%',
                padding: '8px',
                fontSize: '11.5px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
                outline: 'none',
              }}
            />
          </div>

          {/* Safety Notice Strip */}
          <div
            style={{
              background: '#F0FDF4',
              border: '1px solid #BBF7D0',
              borderRadius: '8px',
              padding: '10px',
              fontSize: '11px',
              color: '#166534',
              lineHeight: 1.45,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, marginBottom: '2px' }}>
              <Info size={13} />
              <span>Isolated Architecture</span>
            </div>
            Visual aid adjustments are generated in real-time. Original MongoDB product records remain 100% protected and unmodified.
          </div>

          {isMobileStudio && (
            <button
              type="button"
              onClick={() => setMobileStudioTab('preview')}
              style={{
                width: '100%',
                padding: '11px 16px',
                borderRadius: '10px',
                border: 'none',
                background: currentTheme.primary,
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: `0 4px 12px ${currentTheme.primary}35`,
              }}
            >
              <Eye size={15} />
              <span>Apply &amp; View A4 Preview</span>
            </button>
          )}
        </div>

        {/* RIGHT COLUMN: INTERACTIVE A4 LIVE PREVIEW CANVAS */}
        <div
          className={`zp-va-preview-viewport ${isMobileStudio && mobileStudioTab !== 'preview' ? 'zp-va-mobile-hidden' : ''}`}
        >
          {loadingProduct ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', color: '#FFFFFF', textAlign: 'center' }}>
              <Loader2 size={32} className="animate-spin" style={{ color: '#A78BFA', marginBottom: '12px' }} />
              <div style={{ fontSize: '14.5px', fontWeight: 800 }}>Generating A4 Clinical Dossier...</div>
              <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '4px' }}>Compiling high-resolution packshot and monograph</div>
            </div>
          ) : !selectedProduct ? (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94A3B8' }}>
              <Package size={42} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#FFFFFF', marginBottom: '4px' }}>
                Select a formulation to view its Visual Aid
              </h3>
              <p style={{ fontSize: '12.5px' }}>
                Choose any active product from the Customize panel.
              </p>
            </div>
          ) : (
            <div className="zp-va-canvas-scroll">
              <div
                className="zp-va-scaled-frame"
                style={{
                  width: `${scaledW}px`,
                  height: `${scaledH}px`,
                }}
              >
                <div
                  className="zp-va-scaled-inner"
                  style={{
                    width: `${A4_PX_W}px`,
                    transform: `scale(${zoomScale})`,
                    transformOrigin: 'top left',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  <VisualAidDocument
                    product={selectedProduct}
                    config={config}
                    categoryName={categoryName}
                    previewPage={activePreviewPage}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
