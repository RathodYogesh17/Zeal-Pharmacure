import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { productService } from '../api/productService';
import type { IProduct } from '../types';
import { VisualAidStudioViewer } from '../components/visual-aid/VisualAidStudioViewer';
import '../components/visual-aid/VisualAidStyles.css';
import { usePageSeo } from '../utils/seoUtils';
import { resolveProductCategory } from '../utils/pharmaUtils';

export const ProductVisualAidPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const autoPrint = searchParams.get('print') === '1' || searchParams.get('download') === '1';

  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const { categoryName } = resolveProductCategory(product);

  return (
    <div className="zp-va-page-shell" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#0B0F17' }}>
      <VisualAidStudioViewer
        product={product}
        categoryName={categoryName}
        defaultDesktopScale={0.9}
        backToProductPath={`/products/${product.slug || product._id}`}
        onPrint={handlePrint}
      />
    </div>
  );
};
