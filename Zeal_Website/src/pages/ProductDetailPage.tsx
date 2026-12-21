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
  ProductDetailSidebar,
  ProductDetailLeadForm,
  ProductDetailPromoBanner,
  ProductDetailRelated,
} from '../components/product-detail';
import '../components/product-detail/ProductDetailStyles.css';
import { SingleProductEnquiryModal } from '../components/modals/SingleProductEnquiryModal';
import { BulkProductEnquiryModal } from '../components/modals/BulkProductEnquiryModal';
import { BulkEnquiryFloatingBar } from '../components/products/BulkEnquiryFloatingBar';
import { PageLoader } from '../components/common';
import {
  buildProductShareLines,
  getProductPackDisplay,
  loadBulkSelectionState,
  saveBulkSelectionState,
  toggleBulkSelectionItem,
} from '../utils/pharmaUtils';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { openFranchiseModal, settings } = useSiteSettings();
  const { user } = useAuth();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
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

  // Reviews state
  const [reviewForm, setReviewForm] = useState({
    doctorName: user?.name || '',
    clinicName: '',
    qualification: 'MBBS / MD / B.Pharm',
    rating: 5,
    reviewText: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');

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
      setReviewForm((prev) => ({
        ...prev,
        doctorName: prev.doctorName || user.name || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (slug) {
      loadProduct(slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [slug]);

  // Dynamic OpenGraph, SEO & WhatsApp Sharing Meta Tags
  useEffect(() => {
    if (!product) return;

    // 1. Page Title
    const pageTitle = `${product.name} (${product.dosageForm || 'Pharma'}) | Zeal Pharmacure Surat`;
    document.title = pageTitle;

    // 2. OpenGraph & Twitter Meta Tags
    const ogTitle = `${product.name} - ${product.dosageForm || 'Formulation'} | Zeal Pharmacure`;
    const ogDesc = `${product.genericName || product.composition || 'Pharmaceutical Formulation by Zeal Pharmacure, Surat'}. Packaging: ${getProductPackDisplay(product.packaging, product.packSize)}. Available for stockist and wholesale enquiries.`;
    const galleryFirst = Array.isArray(product.mediaGallery) && product.mediaGallery[0]
      ? (typeof product.mediaGallery[0] === 'string' ? product.mediaGallery[0] : product.mediaGallery[0]?.url)
      : '';
    const rawImg = product.featuredImage || galleryFirst || '';
    const ogImage = rawImg ? getMediaUrl(rawImg) : 'https://res.cloudinary.com/dll2ppcmu/image/upload/v1791789054/zeal-pharma/logos/czdkyvkh1vtp3bgqd9il.png';
    const ogUrl = window.location.href;

    const setMeta = (attr: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', ogDesc);
    setMeta('property', 'og:title', ogTitle);
    setMeta('property', 'og:description', ogDesc);
    setMeta('property', 'og:image', ogImage);
    setMeta('property', 'og:image:alt', `${product.name} Packshot`);
    setMeta('property', 'og:url', ogUrl);
    setMeta('property', 'og:type', 'product');
    setMeta('property', 'og:site_name', 'Zeal Pharmacure');

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', ogTitle);
    setMeta('name', 'twitter:description', ogDesc);
    setMeta('name', 'twitter:image', ogImage);

    // 3. Structured JSON-LD Schema for Google & Rich Previews
    let scriptTag = document.getElementById('zp-product-schema') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'zp-product-schema';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.text = JSON.stringify({
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: product.name,
      image: [ogImage],
      description: ogDesc,
      brand: {
        '@type': 'Brand',
        name: 'Zeal Pharmacure',
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.mrp || 0,
        availability:
          product.availabilityStatus === 'OUT_OF_STOCK'
            ? 'https://schema.org/OutOfStock'
            : product.availabilityStatus === 'LIMITED_STOCK'
              ? 'https://schema.org/LimitedAvailability'
              : 'https://schema.org/InStock',
        seller: {
          '@type': 'Organization',
          name: 'Zeal Pharmacure',
        },
      },
    });

    return () => {
      document.title = 'Zeal Pharmacure | Pharmaceutical Marketing & Distribution — Surat, Gujarat';
      const sTag = document.getElementById('zp-product-schema');
      if (sTag) sTag.remove();
    };
  }, [product]);

  const loadProduct = async (productSlug: string) => {
    let hadCached = false;

    // 1. Instant Cache Look-up: check if product is already in localStorage catalog cache
    try {
      const rawCache = localStorage.getItem('zeal_products_cache');
      if (rawCache) {
        const parsed = JSON.parse(rawCache);
        const list: IProduct[] = Array.isArray(parsed) ? parsed : parsed?.data;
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

            // Pre-populate sibling list for instant Prev / Next buttons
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
      if (!hadCached) {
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
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !reviewForm.doctorName.trim() || !reviewForm.reviewText.trim()) return;

    setSubmittingReview(true);
    setReviewSuccess('');
    setReviewError('');

    try {
      await productService.submitReview(product.slug || product._id, {
        doctorName: reviewForm.doctorName.trim(),
        clinicName: reviewForm.clinicName.trim() || undefined,
        qualification: reviewForm.qualification.trim() || undefined,
        rating: reviewForm.rating,
        reviewText: reviewForm.reviewText.trim(),
      });

      setReviewSuccess('Thank you! Your clinical review has been submitted for moderation and will appear once approved by the QA team.');
      setReviewForm({
        doctorName: '',
        clinicName: '',
        qualification: 'MBBS / MD / B.Pharm',
        rating: 5,
        reviewText: '',
      });
      setTimeout(() => setReviewSuccess(''), 5000);
    } catch (err: any) {
      setReviewError(err?.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmittingReview(false);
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

  const categoryName = typeof product.category === 'object' && product.category?.name
    ? product.category.name
    : product.subCategoryName
      ? product.subCategoryName
      : product.therapeuticClass
        ? product.therapeuticClass
        : typeof product.category === 'string' && product.category && !product.category.match(/^[0-9a-fA-F]{24}$/)
          ? product.category
          : product.dosageForm
            ? `${product.dosageForm} Formulation`
            : 'Therapeutic Formulations';

  const categorySlug = typeof product.category === 'object' && product.category?.slug
    ? product.category.slug
    : typeof product.category === 'string' && !product.category.match(/^[0-9a-fA-F]{24}$/)
      ? product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      : product.subCategoryName
        ? product.subCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        : '';

  const isCurrentInBulk = bulkProducts.some((p) => p._id === product._id);

  // Compute Prev & Next Product
  const siblingList = categoryProducts.length > 0 ? categoryProducts : relatedProducts;
  const currentIndex = siblingList.findIndex((p) => p._id === product._id || p.slug === product.slug);
  const prevProduct = currentIndex > 0 ? siblingList[currentIndex - 1] : siblingList[siblingList.length - 1];
  const nextProduct = currentIndex >= 0 && currentIndex < siblingList.length - 1 ? siblingList[currentIndex + 1] : siblingList[0];

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 'clamp(36px, 7vw, 90px)' }}>
      {/* 1. Top Breadcrumbs Bar */}
      <div className="zp-product-topbar" style={{ background: '#FFFFFF', borderBottom: '1.5px solid #E2E8F0', padding: 'clamp(8px, 2vw, 14px) clamp(10px, 3vw, 24px)' }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px 12px' }}>
          <div className="zp-product-topbar-crumbs" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'clamp(11px, 2.8vw, 13px)', color: '#64748B', flexWrap: 'wrap', minWidth: 0 }}>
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
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
              </svg>
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: '6px', fontSize: '12px' }}
            >
              {copiedLink ? <Check size={13} style={{ color: '#10B981' }} /> : <Share2 size={13} />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
            </button>

            <Link to="/products" className="btn btn-secondary btn-sm" style={{ borderRadius: '6px', fontSize: '12px' }}>
              <ArrowLeft size={13} />
              <span>Catalog</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Page Layout Container */}
      <div className="zp-product-detail-container">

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
              reviewForm={reviewForm}
              setReviewForm={setReviewForm}
              submittingReview={submittingReview}
              reviewSuccess={reviewSuccess}
              reviewError={reviewError}
              handleReviewSubmit={handleReviewSubmit}
            />

            {/* Shifted below review/tabs parent box: B2B Stockist Monopoly Inquiry Form */}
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

          {/* RIGHT SIDEBAR STREAM */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <ProductDetailSidebar
              currentProduct={product}
              relatedProducts={relatedProducts}
              categoryName={categoryName}
              onOpenFranchise={openFranchiseModal}
            />
          </div>
        </div>

        {/* 4. FULL WIDTH SECTION 1: Stockist Partnership Promo Banner */}
        <div style={{ width: '100%', marginBottom: 'clamp(20px, 4vw, 40px)' }}>
          <ProductDetailPromoBanner
            onClaimMonopoly={openFranchiseModal}
            categoryName={categoryName}
          />
        </div>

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

        {/* 6. FULL WIDTH SECTION 3: Bottom Prev / Next Formulation Navigation Links */}
        <div className="zp-product-nav-row">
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
