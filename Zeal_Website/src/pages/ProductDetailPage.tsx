import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Pill, ArrowLeft, Share2, Check, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { productService } from '../api/productService';
import { enquiryService } from '../api/enquiryService';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useAuth } from '../context/AuthContext';
import { getMediaUrl } from '../utils/mediaUtils';
import type { IProduct } from '../types';
import {
  ProductDetailGallery,
  ProductDetailInfo,
  ProductDetailTabs,
  ProductDetailReviews,
  ProductDetailFaq,
  ProductDetailSidebar,
  ProductDetailLeadForm,
  ProductDetailPromoBanner,
  ProductDetailRelated,
} from '../components/product-detail';
import '../components/product-detail/ProductDetailStyles.css';
import { SingleProductEnquiryModal } from '../components/modals/SingleProductEnquiryModal';
import { BulkProductEnquiryModal } from '../components/modals/BulkProductEnquiryModal';
import { BulkEnquiryFloatingBar } from '../components/products/BulkEnquiryFloatingBar';
import { PageLoader, WhatsAppIcon, QuickCallbackStrip } from '../components/common';
import { RecentlyViewedStrip } from '../components/common/RecentlyViewedStrip';
import { buildDirect1ClickWhatsAppMessage } from '../utils/whatsappMessageBuilder';
import {
  buildProductShareLines,
  loadBulkSelectionState,
  readOfflineCache,
  recordRecentlyViewedProduct,
  resolveProductCategory,
  saveBulkSelectionState,
  toggleBulkSelectionItem,
} from '../utils/pharmaUtils';
import { buildProductSeoPayload, DEFAULT_SITE_LOGO, usePageSeo } from '../utils/seoUtils';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { openFranchiseModal, settings } = useSiteSettings();
  const { user } = useAuth();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOfflineCachedView, setIsOfflineCachedView] = useState(false);
  const [activeImage, setActiveImage] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'clinical' | 'commercial' | 'reviews'>('clinical');
  const [copiedLink, setCopiedLink] = useState(false);

  // Related & Sibling Products
  const [relatedProducts, setRelatedProducts] = useState<IProduct[]>([]);
  const [categoryProducts, setCategoryProducts] = useState<IProduct[]>([]);

  // Enquiry Modals
  const initialBulk = React.useMemo(() => loadBulkSelectionState<IProduct>(), []);
  const [enquiryProduct, setEnquiryProduct] = useState<IProduct | null>(null);
  const [selectedVolume, setSelectedVolume] = useState<string>('100 Packs');
  const [modalInitialQty, setModalInitialQty] = useState<string>('100 Packs');
  const [modalEnquiryLabel, setModalEnquiryLabel] = useState<string>('Wholesale / Bulk Purchase Enquiry');
  const [bulkProducts, setBulkProducts] = useState<IProduct[]>(initialBulk.products);
  const [bulkQuantities, setBulkQuantities] = useState<Record<string, number>>(initialBulk.quantities);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  useEffect(() => {
    saveBulkSelectionState({
      products: bulkProducts,
      quantities: bulkQuantities,
      units: initialBulk.units,
    });
  }, [bulkProducts, bulkQuantities, initialBulk.units]);

  // Quick Inline Stockist Lead Form
  const [leadForm, setLeadForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    companyName: '',
    city: '',
    state: '',
    drugLicenseNumber: '',
    quantity: '100 Packs',
    message: '',
  });
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState('');
  const [leadError, setLeadError] = useState('');
  const isSubmittingLeadRef = React.useRef(false);
  const lastLeadFingerprintRef = React.useRef('');

  useEffect(() => {
    if (user) {
      setLeadForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (slug) {
      loadProduct(slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [slug]);

  useEffect(() => {
    if (product?._id && product?.slug) {
      recordRecentlyViewedProduct(product);
    }
  }, [product?._id, product?.slug]);

  const { categoryName, categorySlug } = React.useMemo(
    () => resolveProductCategory(product),
    [product]
  );

  const productSeoConfig = React.useMemo(() => {
    if (!product) return null;
    const galleryFirst =
      Array.isArray(product.mediaGallery) && product.mediaGallery[0]
        ? typeof product.mediaGallery[0] === 'string'
          ? product.mediaGallery[0]
          : product.mediaGallery[0]?.url
        : '';
    const rawImg = product.featuredImage || galleryFirst || '';
    const ogImage = rawImg ? getMediaUrl(rawImg) : DEFAULT_SITE_LOGO;
    return buildProductSeoPayload(product, categoryName, ogImage, categorySlug);
  }, [product, categoryName, categorySlug]);

  usePageSeo(productSeoConfig);

  const loadProduct = async (productSlug: string) => {
    let hadCached = false;
    setIsOfflineCachedView(false);

    // 1. Instant Cache Look-up: check v2 and legacy localStorage catalog caches (works offline too)
    try {
      const list =
        readOfflineCache<IProduct[]>('zeal_products_cache_v2') ||
        readOfflineCache<IProduct[]>('zeal_products_cache');
      if (Array.isArray(list) && list.length > 0) {
        const found = list.find(
          (p) =>
            (p.slug && p.slug.toLowerCase() === productSlug.toLowerCase()) ||
            p._id === productSlug
        );
        if (found) {
          setProduct(found);
          setActiveImage(found.featuredImage || '');
          setLoading(false);
          hadCached = true;

          // Pre-populate sibling list for instant Prev / Next buttons & offline browsing
          const catId = typeof found.category === 'object' && found.category ? (found.category as any)._id : found.category;
          const sameCat = list.filter((p) => {
            const pCatId = typeof p.category === 'object' && p.category ? (p.category as any)._id : p.category;
            return pCatId && pCatId === catId;
          });
          if (sameCat.length > 1) {
            setCategoryProducts(sameCat);
          }
        }
      }
    } catch {}

    if (!hadCached) {
      setLoading(true);
    }

    try {
      // 2. Fetch fresh full product dossier
      const data = await productService.getProductBySlug(productSlug);
      if (data) {
        setProduct((prev) => (prev ? { ...prev, ...data } : data));
        setActiveImage((prev) => prev || data.featuredImage || '');
        setIsOfflineCachedView(false);
        setLoading(false);

        // 3. Fetch Related & Category siblings in parallel in the background (NON-BLOCKING)
        const catSlug =
          typeof data.category === 'object' && data.category?.slug
            ? data.category.slug
            : typeof data.category === 'string' && !data.category.match(/^[0-9a-fA-F]{24}$/)
              ? data.category
              : '';

        Promise.allSettled([
          productService.getRelatedProducts(data.slug || data._id, 8),
          productService.getProducts({ category: catSlug || undefined, limit: 30 }),
        ]).then(([relatedRes, catRes]) => {
          if (relatedRes.status === 'fulfilled' && Array.isArray(relatedRes.value)) {
            setRelatedProducts(relatedRes.value);
          }
          if (catRes.status === 'fulfilled' && catRes.value?.products) {
            setCategoryProducts(catRes.value.products);
          }
        });
      } else if (!hadCached) {
        setProduct(null);
        setLoading(false);
      }
    } catch (err) {
      console.error('Failed to load product:', err);
      if (hadCached) {
        setIsOfflineCachedView(true);
      } else {
        setLoading(false);
      }
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleToggleBulk = (p: IProduct) => {
    setBulkProducts((prev) => toggleBulkSelectionItem(prev, p));
    setBulkQuantities((prev) => (prev[p._id] ? prev : { ...prev, [p._id]: 100 }));
  };

  const handleBulkQtyChange = (id: string, qty: number) => {
    setBulkQuantities((prev) => ({ ...prev, [id]: Math.max(1, qty) }));
  };

  const handleVolumeChange = (vol: string) => {
    setSelectedVolume(vol);
    setLeadForm((prev) => ({ ...prev, quantity: vol }));
  };

  const handleWholesaleEnquiry = (quantity: string) => {
    if (!product) return;
    setModalInitialQty(quantity || selectedVolume);
    setModalEnquiryLabel('Wholesale / Bulk Purchase Enquiry');
    setEnquiryProduct(product);
  };

  const handleIndividualEnquiry = () => {
    if (!product) return;
    setModalInitialQty('1 Box');
    setModalEnquiryLabel('Individual Product Enquiry');
    setEnquiryProduct(product);
  };

  const handleScrollToStockistForm = () => {
    const formEl = document.getElementById('product-stockist-enquiry-form');
    if (formEl && formEl.offsetParent !== null) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      openFranchiseModal();
    }
  };

  const handleOpenBulkModal = () => {
    setIsBulkModalOpen(true);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || isSubmittingLeadRef.current) return;

    const effName = leadForm.fullName.trim() || user?.name || '';
    const effPhone = leadForm.phone.trim() || user?.phone || '';
    const effEmail = leadForm.email.trim() || user?.email || '';
    const effQty = leadForm.quantity.trim() || selectedVolume;
    const msg = `Product: ${product.name} (${product.genericName || ''}) | Required Qty: ${effQty}${leadForm.message.trim() ? ` | Notes: ${leadForm.message.trim()}` : ''}`.trim();
    const fingerprint = `${effEmail.toLowerCase()}|${effPhone}|${product._id}|${effQty}|${msg}`;

    if (lastLeadFingerprintRef.current === fingerprint) {
      setLeadError('You have already submitted this enquiry. Our business team will contact you shortly.');
      return;
    }

    isSubmittingLeadRef.current = true;
    setSubmittingLead(true);
    setLeadSuccess('');
    setLeadError('');

    try {
      await enquiryService.submitFranchiseEnquiry({
        fullName: effName,
        phone: effPhone,
        email: effEmail,
        companyName: leadForm.companyName.trim() || undefined,
        city: leadForm.city.trim(),
        state: leadForm.state.trim(),
        drugLicenseNumber: leadForm.drugLicenseNumber.trim() || undefined,
        interestedProducts: [product._id],
        message: msg,
        source: 'PRODUCT_PAGE',
      });
      lastLeadFingerprintRef.current = fingerprint;
      setLeadSuccess(
        `Thank you! Your stockist & wholesale enquiry for ${product.name} (${effQty}) has been submitted. Our business team will contact you shortly.`
      );
      setLeadForm({
        fullName: user?.name || '',
        phone: user?.phone || '',
        email: user?.email || '',
        companyName: '',
        city: '',
        state: '',
        drugLicenseNumber: '',
        quantity: selectedVolume,
        message: '',
      });
    } catch (err: any) {
      console.error('Failed to submit lead:', err);
      setLeadError(err?.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      isSubmittingLeadRef.current = false;
      setSubmittingLead(false);
    }
  };

  if (loading) {
    return (
      <PageLoader
        title="Loading Formulation Dossier..."
        subtitle="Fetching product composition, pack details & specifications"
        icon={<Pill size={26} color="#7C3AED" />}
        minHeight="60vh"
      />
    );
  }

  if (!product) {
    return (
      <div style={{ maxWidth: '800px', margin: '80px auto', textAlign: 'center', padding: '40px 20px' }}>
        <AlertCircle size={48} style={{ color: '#EF4444', margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>Formulation Not Found</h2>
        <p style={{ color: '#64748B', marginBottom: '24px' }}>The requested product dossier may have been moved or updated.</p>
        <Link to="/products" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Back to Product Catalog</span>
        </Link>
      </div>
    );
  }

  const isCurrentInBulk = bulkProducts.some((p) => p._id === product._id);

  // Compute Prev & Next Product
  const siblingList = categoryProducts.length > 0 ? categoryProducts : relatedProducts;
  const currentIndex = siblingList.findIndex((p) => p._id === product._id || p.slug === product.slug);
  const prevProduct = currentIndex > 0 ? siblingList[currentIndex - 1] : siblingList[siblingList.length - 1];
  const nextProduct = currentIndex >= 0 && currentIndex < siblingList.length - 1 ? siblingList[currentIndex + 1] : siblingList[0];

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 'clamp(36px, 7vw, 90px)' }}>
      {/* 1. Top Breadcrumbs / Compact Mobile Back Bar */}
      <div className="zp-product-topbar" style={{ background: '#FFFFFF', borderBottom: '1.5px solid #E2E8F0', padding: 'clamp(8px, 2vw, 14px) clamp(10px, 3vw, 24px)' }}>
        <div className="zp-product-topbar-inner" style={{ maxWidth: '1360px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px 12px' }}>
          <Link
            to={`/products${categorySlug ? `?category=${categorySlug}` : ''}`}
            className="zp-product-mobile-back"
          >
            <ArrowLeft size={15} />
            <span>{categoryName}</span>
          </Link>

          <div className="zp-product-topbar-crumbs zp-hide-mobile-app" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'clamp(11px, 2.8vw, 13px)', color: '#64748B', flexWrap: 'wrap', minWidth: 0 }}>
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link to="/products" style={{ color: '#64748B', textDecoration: 'none' }}>Formulations</Link>
            <span>/</span>
            <Link
              to={`/products${categorySlug ? `?category=${categorySlug}` : ''}`}
              style={{ color: 'var(--zp-primary)', fontWeight: 600, textDecoration: 'none' }}
            >
              {categoryName}
            </Link>
            <span>/</span>
            <strong style={{ color: '#0F172A' }}>{product.name}</strong>
          </div>

          <div className="zp-product-topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
                const shareUrl = isLocal
                  ? `https://zealpharmacure.com/products/${product.slug || product._id}`
                  : window.location.href;

                const phone = settings?.whatsappNumber || '+91 9909160190';
                const shareText = buildProductShareLines(shareUrl, phone).join('\n');
                window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
              }}
              className="btn btn-secondary btn-sm"
              style={{
                borderRadius: '6px',
                fontSize: '12px',
                color: '#15803D',
                background: '#F0FDF4',
                borderColor: '#86EFAC',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
              title="Share on WhatsApp"
            >
              <WhatsAppIcon size={13} />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: '6px', fontSize: '12px' }}
            >
              {copiedLink ? <Check size={13} style={{ color: '#10B981' }} /> : <Share2 size={13} />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>

            <Link to="/products" className="btn btn-secondary btn-sm zp-hide-mobile-app" style={{ borderRadius: '6px', fontSize: '12px' }}>
              <ArrowLeft size={13} />
              <span>Catalog</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Page Layout Container */}
      <div className="zp-product-detail-container">
        {isOfflineCachedView && (
          <div className="zp-offline-catalog-banner" role="status">
            <span>Offline Mode • Showing saved formulation details from your device</span>
          </div>
        )}

        {/* 2. Top Hero Stage: Balanced 2-Column Showcase (Gallery Left + Info Right) */}
        <div className="product-hero-2col">
          {/* Gallery Showcase Stage */}
          <ProductDetailGallery
            product={product}
            activeImage={activeImage}
            setActiveImage={setActiveImage}
          />

          {/* Product Header, Salt, Specs, and B2B CTAs */}
          <ProductDetailInfo
            product={product}
            categoryName={categoryName}
            selectedVolume={selectedVolume}
            onVolumeChange={handleVolumeChange}
            onWholesaleEnquiry={handleWholesaleEnquiry}
            onIndividualEnquiry={handleIndividualEnquiry}
            onStockistEnquiry={handleScrollToStockistForm}
            isBulkSelected={isCurrentInBulk}
            onToggleBulk={() => handleToggleBulk(product)}
          />
        </div>

        {/* 3. 2-Column Section: Left 3 Tabs + Right Sidebar */}
        <div className="product-lower-2col">
          {/* LEFT: 3 Detailed Clinical Information Tabs & Shifted Enquiry Form Below It */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', minWidth: 0, width: '100%' }}>
            <ProductDetailTabs
              product={product}
              categoryName={categoryName}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />

            {/* Shifted below review/tabs parent box: B2B Stockist Monopoly Inquiry Form (desktop/tablet, mobile uses sticky Get Rate & Callback) */}
            <div className="zp-hide-mobile-app">
              <ProductDetailLeadForm
                product={product}
                leadForm={leadForm}
                setLeadForm={setLeadForm}
                submittingLead={submittingLead}
                leadSuccess={leadSuccess}
                leadError={leadError}
                handleLeadSubmit={handleLeadSubmit}
              />
            </div>
          </div>

          {/* RIGHT SIDEBAR STREAM (hidden on mobile <=768px to keep product view tight) */}
          <div className="zp-hide-mobile-app" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <ProductDetailSidebar
              currentProduct={product}
              relatedProducts={relatedProducts}
              categoryName={categoryName}
              onOpenFranchise={openFranchiseModal}
            />
          </div>
        </div>

        {/* 3.3 QUICK 15-SECOND WHOLESALE CALLBACK STRIP */}
        <QuickCallbackStrip
          product={product}
          selectedQuantity={selectedVolume}
          source="PRODUCT_PAGE"
        />

        {/* 3.5 DEDICATED VERIFIED REVIEWS & RATING SECTION (Visible on Mobile & PC) */}
        <ProductDetailReviews
          product={product}
          onRequestWholesale={() => handleWholesaleEnquiry(selectedVolume)}
          onRatingUpdated={(avg, total) =>
            setProduct((prev) => (prev ? { ...prev, averageRating: avg, totalReviews: total } : prev))
          }
        />

        {/* 4. FULL WIDTH SECTION 1: Stockist Partnership Promo Banner (desktop/tablet, redundant on mobile app view) */}
        <div className="zp-hide-mobile-app" style={{ width: '100%', marginBottom: 'clamp(20px, 4vw, 40px)' }}>
          <ProductDetailPromoBanner
            onClaimMonopoly={openFranchiseModal}
            categoryName={categoryName}
          />
        </div>

        {/* 4.5 Crawl-visible Product Composition & FAQs Section */}
        <ProductDetailFaq product={product} categoryName={categoryName} />

        {/* 5. FULL WIDTH SECTION 2: Dynamic Related Formulations */}
        <div style={{ width: '100%', marginBottom: 'clamp(20px, 4vw, 40px)' }}>
          <ProductDetailRelated
            currentProduct={product}
            categoryName={categoryName}
            categorySlug={categorySlug}
            onEnquireProduct={(p) => {
              setModalInitialQty('100 Packs');
              setModalEnquiryLabel('Wholesale / Product Enquiry');
              setEnquiryProduct(p);
            }}
            bulkSelectedIds={bulkProducts.map((b) => b._id)}
            onToggleBulk={handleToggleBulk}
          />
        </div>

        {/* 5.5 Recently Viewed Medicines Comparison Strip */}
        <RecentlyViewedStrip excludeSlug={product.slug} compact nested />

        {/* 6. FULL WIDTH SECTION 3: Bottom Prev / Next Formulation Navigation Links (hidden on <=768px since Related & Recent rails live right above) */}
        <div className="zp-product-nav-row zp-hide-mobile-app">
          {prevProduct && (
            <Link
              to={`/products/${prevProduct.slug || prevProduct._id}`}
              className="zp-product-nav-link"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '12px',
                background: '#FFFFFF',
                border: '1.5px solid #E2E8F0',
                color: '#334155',
                fontSize: '13.5px',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--zp-primary)';
                e.currentTarget.style.color = 'var(--zp-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.color = '#334155';
              }}
            >
              <ChevronLeft size={16} />
              <span>Previous: <strong>{prevProduct.name}</strong></span>
            </Link>
          )}

          {nextProduct && (
            <Link
              to={`/products/${nextProduct.slug || nextProduct._id}`}
              className="zp-product-nav-link"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '12px',
                background: '#FFFFFF',
                border: '1.5px solid #E2E8F0',
                color: '#334155',
                fontSize: '13.5px',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--zp-primary)';
                e.currentTarget.style.color = 'var(--zp-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.color = '#334155';
              }}
            >
              <span>Next: <strong>{nextProduct.name}</strong></span>
              <ChevronRight size={16} />
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Conversion Bar (Tablet & Phone) */}
      <div className="zp-pd-mobile-sticky-bar" role="region" aria-label="Quick Product Actions">
        <div className="zp-pd-mobile-sticky-info">
          <div className="zp-pd-mobile-sticky-name">{product.name}</div>
          <div className="zp-pd-mobile-sticky-meta">
            {product.mrp !== undefined && product.mrp !== null
              ? `MRP ₹${product.mrp.toLocaleString('en-IN')} • ${selectedVolume}`
              : `${product.dosageForm || 'Formulation'} • ${selectedVolume}`}
          </div>
        </div>
        <div className="zp-pd-mobile-sticky-actions">
          <button
            type="button"
            onClick={() => handleWholesaleEnquiry(selectedVolume)}
            className="zp-pd-sticky-rate-btn"
          >
            Get Rate
          </button>
          <button
            type="button"
            onClick={() => {
              const waText = buildDirect1ClickWhatsAppMessage({
                productName: product.name,
                genericName: product.genericName || product.composition,
                dosageForm: product.dosageForm,
                packaging: product.packaging,
                mrp: product.mrp,
                quantity: selectedVolume,
                productUrl: window.location.href,
                authUser: user
                  ? { name: user.name, phone: user.phone, email: user.email }
                  : undefined,
              });
              const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
              window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(waText)}`, '_blank');
            }}
            className="zp-pd-sticky-wa-btn"
            aria-label="WhatsApp Enquiry"
          >
            <WhatsAppIcon size={16} />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Single Product / Wholesale Enquiry Modal */}
      <SingleProductEnquiryModal
        product={enquiryProduct}
        onClose={() => setEnquiryProduct(null)}
        initialQuantity={modalInitialQty}
        enquiryTypeLabel={modalEnquiryLabel}
      />

      {/* Bulk Product Enquiry Modal */}
      <BulkProductEnquiryModal
        products={bulkProducts}
        availableProducts={[product, ...relatedProducts]}
        initialQuantities={bulkQuantities}
        onQuantityChange={handleBulkQtyChange}
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onAddProduct={handleToggleBulk}
        onRemoveProduct={(id) => setBulkProducts((prev) => prev.filter((p) => p._id !== id))}
        onClearAll={() => {
          setBulkProducts([]);
          setBulkQuantities({});
        }}
      />

      {/* Floating Bulk Enquiry Bar */}
      <BulkEnquiryFloatingBar
        selectedProducts={bulkProducts}
        quantities={bulkQuantities}
        onQuantityChange={handleBulkQtyChange}
        onRemoveProduct={(id) => setBulkProducts((prev) => prev.filter((p) => p._id !== id))}
        onOpenModal={handleOpenBulkModal}
        onClearAll={() => {
          setBulkProducts([]);
          setBulkQuantities({});
        }}
      />
    </div>
  );
};
