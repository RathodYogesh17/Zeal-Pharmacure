import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Printer,
  ArrowLeft,
  Sparkles,
  Palette,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Loader2,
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
import { usePageSeo } from '../utils/seoUtils';

export const ProductVisualAidPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const autoPrint = searchParams.get('print') === '1' || searchParams.get('download') === '1';

  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [config, setConfig] = useState<IVisualAidConfig>({
    theme: 'purple',
    showMrp: true,
    showRatings: true,
    showAngleGallery: true,
    showSafetyMatrix: true,
    showDosageTimeline: true,
    targetAudience: 'HCP',
    pageLayout: 'auto',
  });

  const [zoomScale, setZoomScale] = useState<number>(0.9);

  const visualAidSeo = React.useMemo(() => {
    if (!product) return null;
    const targetSlug = product.slug || slug || '';
    return {
      title: `${product.name} - Scientific Visual Aid | Zeal Pharmacure Surat`,
      description: `${product.name} (${product.composition || product.genericName || product.dosageForm || 'Formulation'}) scientific visual aid and composition overview by Zeal Pharmacure, Surat.`,
      canonicalPath: `/products/${targetSlug}/visual-aid`,
    };
  }, [product, slug]);

  usePageSeo(visualAidSeo);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await productService.getProductBySlug(slug);
        if (isMounted) {
          if (data) {
            setProduct(data);
          } else {
            setError('Product dossier not found');
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Failed loading product monograph');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Auto-trigger print dialog if requested via URL
  useEffect(() => {
    if (product && autoPrint && !loading) {
      const timer = setTimeout(() => {
        window.print();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [product, autoPrint, loading]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#0B0F17', color: '#FFFFFF' }}>
        <Loader2 size={32} className="animate-spin" style={{ color: '#7C3AED' }} />
        <span style={{ fontSize: '14px', fontWeight: 700, color: '#94A3B8' }}>Generating MNC A4 Product Dossier...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '30px', textAlign: 'center' }}>
        <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>{error || 'Product Not Found'}</h3>
        <Link to="/products" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '999px', fontSize: '13px' }}>
          Back to Products Catalog
        </Link>
      </div>
    );
  }

  const currentTheme = VISUAL_AID_THEMES[config.theme];
  const categoryName = typeof product.category === 'object' && product.category?.name
    ? product.category.name
    : product.subCategoryName || product.therapeuticClass || 'Pharmaceutical Formulation';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#0B0F17' }}>
      {/* 1. TOP TOOLBAR (Hidden in print) */}
      <div
        className="no-print"
        style={{
          background: '#0F172A',
          borderBottom: '1px solid #334155',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          color: '#FFFFFF',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        {/* Left: Back & Product Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <Link
            to={`/products/${product.slug || product._id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: '#1E293B',
              color: '#F8FAFC',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none',
              border: '1px solid #334155',
            }}
          >
            <ArrowLeft size={13} />
            <span>Product Page</span>
          </Link>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '15px', fontWeight: 900, margin: 0, color: '#F8FAFC' }}>
                {product.name}
              </h2>
              <span
                style={{
                  background: currentTheme.primary,
                  color: '#FFFFFF',
                  fontSize: '9.5px',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  border: `1px solid ${currentTheme.primaryBorder}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Sparkles size={9} />
                <span>MNC Visual Aid</span>
              </span>
            </div>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>
              {product.genericName || product.composition}
            </span>
          </div>
        </div>

        {/* Center: Theme Selector & Zoom */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Palette */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#1E293B', padding: '3px 8px', borderRadius: '8px', border: '1px solid #334155' }}>
            <Palette size={12} style={{ color: '#94A3B8', marginRight: '4px' }} />
            {(['purple', 'navy', 'teal', 'emerald'] as VisualAidTheme[]).map((thm) => (
              <button
                key={thm}
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, theme: thm }))}
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: VISUAL_AID_THEMES[thm].primary,
                  border: config.theme === thm ? '2px solid #FFFFFF' : '1px solid transparent',
                  cursor: 'pointer',
                  transform: config.theme === thm ? 'scale(1.15)' : 'scale(1)',
                  transition: 'transform 0.15s ease',
                }}
                title={`${thm.toUpperCase()} Theme`}
              />
            ))}
          </div>

          {/* Zoom */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', background: '#1E293B', padding: '2px 6px', borderRadius: '8px', border: '1px solid #334155' }}>
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Math.max(0.5, prev - 0.1))}
              style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              title="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#E2E8F0', minWidth: '38px', textAlign: 'center' }}>
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Math.min(1.3, prev + 0.1))}
              style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              title="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(0.9)}
              style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              title="Reset Zoom"
            >
              <Maximize2 size={12} />
            </button>
          </div>
        </div>

        {/* Right: Print / Save A4 PDF Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Browser Print / Save as PDF */}
          <button
            type="button"
            onClick={handlePrint}
            style={{
              background: `linear-gradient(135deg, ${currentTheme.primary} 0%, ${currentTheme.accent} 100%)`,
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 20px',
              fontSize: '12.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: `0 4px 14px ${currentTheme.primary}50`,
              transition: 'all 0.15s ease',
            }}
            title="Print or Save as PDF via Browser"
          >
            <Printer size={14} />
            <span>Save as PDF / Print</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN PREVIEW CANVAS */}
      <div
        className="zp-va-preview-viewport"
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '32px 20px 80px',
        }}
      >
        <div
          style={{
            transform: `scale(${zoomScale})`,
            transformOrigin: 'top center',
            transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <VisualAidDocument
            product={product}
            config={config}
            categoryName={categoryName}
          />
        </div>
      </div>
    </div>
  );
};
