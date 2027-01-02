import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { Search, ShoppingBag, Send, FileDown, Loader2 } from 'lucide-react';
import { productService } from '../api/productService';
import { categoryService } from '../api/categoryService';
import type { IProduct, ICategory } from '../types';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useAuth } from '../context/AuthContext';
import { PreFooterBanner } from '../components/layout/PreFooterBanner';
import { appToast, Pagination, SectionHeader, ProductGrid, ProductSkeletonGrid, QuickCallbackStrip } from '../components/common';
import { RecentlyViewedStrip } from '../components/common/RecentlyViewedStrip';
import { CategoryQuickPillsBar } from '../components/products/CategoryQuickPillsBar';
import { SingleProductEnquiryModal, BulkProductEnquiryModal, CatalogLeadModal } from '../components/modals';
import { getMediaUrl } from '../utils/mediaUtils';
import { buildProductListSchema, usePageSeo } from '../utils/seoUtils';
import {
  loadBulkSelectionState,
  readOfflineCache,
  readTimedCache,
  resolvePopularFormulations,
  saveBulkSelectionState,
  toggleBulkSelectionItem,
  writeTimedCache,
} from '../utils/pharmaUtils';
import { matchesProductSearchQuery, scoreProductSearchMatch } from '../utils/productSeoRules.js';
import {
  ProductListItem,
  BulkEnquiryFloatingBar,
  ProductFilterBar,
  ProductHeroBanners,
  ProductMiddleBanners,
  ProductBottomBanners,
} from '../components/products';

const PRODUCTS_PER_PAGE = 12;
const ALPHABET = ['ALL', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categorySlug: routeCategorySlug } = useParams<{ categorySlug?: string }>();
  const navigate = useNavigate();
  const { openFranchiseModal } = useSiteSettings();
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);

  // Modals & Single/Bulk Enquiry State
  const initialBulk = useMemo(() => loadBulkSelectionState<IProduct>(), []);
  const [singleEnquiryProduct, setSingleEnquiryProduct] = useState<IProduct | null>(null);
  const [bulkEnquiryList, setBulkEnquiryList] = useState<IProduct[]>(initialBulk.products);
  const [bulkQuantities, setBulkQuantities] = useState<Record<string, number>>(initialBulk.quantities);
  const [bulkUnits, setBulkUnits] = useState<Record<string, string>>(initialBulk.units);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isCatalogLeadOpen, setIsCatalogLeadOpen] = useState(false);

  useEffect(() => {
    saveBulkSelectionState({
      products: bulkEnquiryList,
      quantities: bulkQuantities,
      units: bulkUnits,
    });
  }, [bulkEnquiryList, bulkQuantities, bulkUnits]);

  const handleDownloadCatalogPdf = async () => {
    if (!isAuthenticated) {
      setIsCatalogLeadOpen(true);
      return;
    }
    try {
      setIsDownloadingPdf(true);
      await productService.downloadCatalogPdf();
    } catch (err: any) {
      appToast.error(err.message || 'Failed to download catalog PDF. Please try again.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleOpenSingleEnquiry = (p: IProduct) => {
    setSingleEnquiryProduct(p);
  };

  const handleOpenBulkModal = () => {
    setIsBulkModalOpen(true);
  };

  // Filter states
  const selectedCategory = routeCategorySlug || searchParams.get('category') || 'ALL';
  const selectedLetter = searchParams.get('letter') || 'ALL';
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedDosage, setSelectedDosage] = useState<string>('ALL');
  const [selectedPrescription, setSelectedPrescription] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Date Range Filter
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);

  const activeCategoryObj = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'ALL') return null;
    const target = selectedCategory.toLowerCase().trim();
    return (
      categories.find(
        (c) => c.slug?.toLowerCase().trim() === target || c.name?.toLowerCase().trim() === target || String(c._id) === selectedCategory
      ) || null
    );
  }, [categories, selectedCategory]);

  // SEO Page Title, Description, Canonical URL & Structured Catalog Schema (zero visual changes)
  const seoCanonicalPath =
    selectedCategory && selectedCategory !== 'ALL'
      ? `/products/category/${activeCategoryObj?.slug || selectedCategory}`
      : '/products';
  const seoTitle = activeCategoryObj
    ? `${activeCategoryObj.name} Formulations | Official Brand Catalog — Zeal Pharmacure`
    : 'Pharmaceutical Formulations & Products Catalog | Zeal Pharmacure';
  const seoDescription = activeCategoryObj
    ? activeCategoryObj.description?.trim() ||
      `Explore ${activeCategoryObj.name} branded pharmaceutical formulations from Zeal Pharmacure, Surat — available for authorized stockists, chemists, and wholesale buyers across India.`
    : 'Explore over 130 branded pharmaceutical formulations from Zeal Pharmacure, Surat — tablets, capsules, syrups, creams, and nutraceuticals available for stockists and wholesale buyers across India.';

  const catalogStructuredData = useMemo(
    () =>
      buildProductListSchema(
        products,
        activeCategoryObj ? `${activeCategoryObj.name} — Zeal Pharmacure` : 'Zeal Pharmacure Pharmaceutical Product Portfolio',
        seoCanonicalPath
      ),
    [products, activeCategoryObj, seoCanonicalPath]
  );

  usePageSeo({
    title: seoTitle,
    description: seoDescription,
    canonicalPath: seoCanonicalPath,
    structuredData: catalogStructuredData,
  });

  useEffect(() => {
    // Load categories: cache-first then refresh (with offline fallback)
    const CAT_CACHE_KEY = 'zeal_home_categories';
    const cachedCats = readTimedCache<ICategory[]>(CAT_CACHE_KEY) || readOfflineCache<ICategory[]>(CAT_CACHE_KEY);
    if (Array.isArray(cachedCats) && cachedCats.length > 0) {
      setCategories(cachedCats);
    }
    categoryService.getCategories()
      .then(cats => {
        if (cats && cats.length > 0) {
          setCategories(cats);
          writeTimedCache(CAT_CACHE_KEY, cats);
        }
      })
      .catch(() => {});
    fetchProducts();
  }, []);

  // Sync URL ?search= parameter when user navigates from global mobile search bar
  const urlSearchParam = searchParams.get('search');
  useEffect(() => {
    if (urlSearchParam !== null) {
      setSearchQuery(urlSearchParam);
    }
  }, [urlSearchParam]);

  // Trigger Price List PDF modal/download cleanly if launched from Home Quick Launcher
  const openActionParam = searchParams.get('open');
  useEffect(() => {
    if (openActionParam === 'catalog-pdf') {
      void handleDownloadCatalogPdf();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openActionParam]);

  // Reset to page 1 whenever any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedLetter, searchQuery, selectedDosage, selectedPrescription, sortBy, startDate, endDate]);

  // Smooth scroll down to catalog if category filter is passed via URL query
  useEffect(() => {
    if (selectedCategory && selectedCategory !== 'ALL') {
      const timer = setTimeout(() => {
        scrollToCatalog();
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [selectedCategory]);

  const PRODUCT_CACHE_KEY = 'zeal_products_cache_v2';

  const fetchProducts = async () => {
    // Try to load from cache first for instant display
    const cached = readTimedCache<IProduct[]>(PRODUCT_CACHE_KEY);
    const isFakeCache = Array.isArray(cached) && (cached.length <= 6 || cached[0]?._id === 'prod-1');
    if (!isFakeCache && Array.isArray(cached) && cached.length > 0) {
      setProducts(cached);
      setLoading(false);
      // Still refresh in background silently
      productService.getProducts({ limit: 1000, sort: 'name' })
        .then(res => {
          const fresh = res?.products || [];
          if (fresh.length > 0) {
            setProducts(fresh);
            setIsOfflineFallback(false);
            writeTimedCache(PRODUCT_CACHE_KEY, fresh);
          }
        })
        .catch(() => {
          if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setIsOfflineFallback(true);
          }
        });
      return;
    }

    const offlineSaved = readOfflineCache<IProduct[]>(PRODUCT_CACHE_KEY);
    const hasOfflineSaved =
      Array.isArray(offlineSaved) && offlineSaved.length > 6 && offlineSaved[0]?._id !== 'prod-1';
    if (hasOfflineSaved && offlineSaved) {
      setProducts(offlineSaved);
      setLoading(false);
    } else {
      setLoading(true);
    }

    try {
      const res = await productService.getProducts({
        limit: 1000,
        sort: 'name',
      });
      const prods = res?.products || [];
      setProducts(prods);
      setIsOfflineFallback(false);
      // Cache the fresh result
      writeTimedCache(PRODUCT_CACHE_KEY, prods);
    } catch (err) {
      console.warn('Failed to fetch products', err);
      if (hasOfflineSaved) {
        setIsOfflineFallback(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (slug: string) => {
    const params = new URLSearchParams(searchParams);
    params.delete('category');
    const qs = params.toString();
    if (slug === 'ALL') {
      navigate(`/products${qs ? `?${qs}` : ''}`);
    } else {
      navigate(`/products/category/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`);
    }
    scrollToCatalog();
  };

  const handleLetterChange = (letter: string) => {
    const params = new URLSearchParams(searchParams);
    if (letter === 'ALL') {
      params.delete('letter');
    } else {
      params.set('letter', letter);
    }
    setSearchParams(params);
  };

  const clearAllFilters = () => {
    if (routeCategorySlug) {
      navigate('/products');
    } else {
      setSearchParams({});
    }
    setSearchQuery('');
    setSelectedDosage('ALL');
    setSelectedPrescription('ALL');
    setSortBy('newest');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  const scrollToCatalog = () => {
    const catalogElem = document.getElementById('product-catalog-anchor');
    if (catalogElem) {
      catalogElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Toggle Bulk Selection
  const handleToggleBulk = (p: IProduct) => {
    setBulkEnquiryList(prev => toggleBulkSelectionItem(prev, p));
    setBulkQuantities(prev => (prev[p._id] ? prev : { ...prev, [p._id]: 100 }));
  };

  const handleAddToBulk = (p: IProduct) => {
    setBulkEnquiryList(prev => (prev.some(item => item._id === p._id) ? prev : [...prev, p]));
    setBulkQuantities(prev => (prev[p._id] ? prev : { ...prev, [p._id]: 100 }));
  };

  const handleBulkQuantityChange = (id: string, qty: number) => {
    setBulkQuantities(prev => ({ ...prev, [id]: Math.max(1, qty) }));
  };

  const handleRemoveFromBulk = (id: string) => {
    setBulkEnquiryList(prev => prev.filter(p => p._id !== id));
  };

  const handleClearBulk = () => {
    setBulkEnquiryList([]);
    setBulkQuantities({});
    setBulkUnits({});
  };

  // Active filters count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'ALL') count++;
    if (selectedLetter !== 'ALL') count++;
    if (selectedDosage !== 'ALL') count++;
    if (selectedPrescription !== 'ALL') count++;
    if (searchQuery.trim()) count++;
    if (startDate || endDate) count++;
    return count;
  }, [selectedCategory, selectedLetter, selectedDosage, selectedPrescription, searchQuery, startDate, endDate]);

  // Client-side search, letter match, date filter, prescription, and sort
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. A-Z Letter Filter
    if (selectedLetter && selectedLetter !== 'ALL') {
      const targetChar = selectedLetter.trim().toUpperCase();
      result = result.filter(p => (p.name || '').trim().toUpperCase().startsWith(targetChar));
    }

    // 2. Search query filter (matches brand, composition/salt, category & therapeutic uses)
    if (searchQuery.trim()) {
      result = result.filter(p => {
        const catLabel =
          typeof p.category === 'object' && p.category
            ? (p.category as any).name || ''
            : typeof p.category === 'string'
              ? p.category
              : '';
        return matchesProductSearchQuery(p, searchQuery, catLabel);
      });
    }

    // 3. Category / Division Filter
    if (selectedCategory !== 'ALL') {
      const target = selectedCategory.toLowerCase().trim();

      // Find the category definition matching the URL parameter
      const targetCatObj = categories.find(
        c =>
          c.slug.toLowerCase().trim() === target ||
          c.name.toLowerCase().trim() === target ||
          String(c._id) === selectedCategory
      );

      const targetId = targetCatObj ? String(targetCatObj._id) : '';
      // targetSlug: prefer matched cat slug, otherwise use the raw URL param (it IS the slug from HomeCategoriesGrid)
      const targetSlug = targetCatObj ? targetCatObj.slug.toLowerCase().trim() : target;
      const targetName = targetCatObj ? targetCatObj.name.toLowerCase().trim() : target;

      result = result.filter(p => {
        if (!p.category && !p.subCategoryName && !(p as any).categorySlug) return false;

        // 1. Populated Category Object (most common — backend populates category)
        if (typeof p.category === 'object' && p.category) {
          const cat = p.category as any;
          const catSlug = (cat.slug || '').toLowerCase().trim();
          const catName = (cat.name || '').toLowerCase().trim();
          const catId = cat._id ? String(cat._id) : '';

          // Direct slug match first (fastest & most reliable)
          if (catSlug && catSlug === targetSlug) return true;
          if (catSlug && catSlug === target) return true;
          // Name match
          if (catName && catName === targetName) return true;
          if (catName && catName === target) return true;
          // ID match
          if (catId && (catId === targetId || catId === selectedCategory)) return true;
          // Partial slug containment (handles minor slug variations)
          if (catSlug && targetSlug && (targetSlug.includes(catSlug) || catSlug.includes(targetSlug))) return true;
          if (catName && targetName && (targetName.includes(catName) || catName.includes(targetName))) return true;
        }

        // 2. Unpopulated Category string (ID or Name or Slug)
        if (typeof p.category === 'string' && p.category.trim()) {
          const pCatStr = p.category.trim();
          const pCatLower = pCatStr.toLowerCase();

          // Direct ID or text match
          if (
            pCatStr === targetId ||
            pCatStr === selectedCategory ||
            pCatLower === targetSlug ||
            pCatLower === targetName ||
            pCatLower === target
          ) {
            return true;
          }

          // Check if product's category string maps to a category in categories list
          const productCat = categories.find(
            c =>
              String(c._id) === pCatStr ||
              c.name.toLowerCase().trim() === pCatLower ||
              c.slug.toLowerCase().trim() === pCatLower
          );

          if (productCat) {
            const prodCatSlug = productCat.slug.toLowerCase().trim();
            const prodCatName = productCat.name.toLowerCase().trim();
            const prodCatId = String(productCat._id);

            if (
              prodCatSlug === targetSlug ||
              prodCatName === targetName ||
              prodCatId === targetId ||
              prodCatId === selectedCategory ||
              prodCatSlug.includes(targetSlug) ||
              targetSlug.includes(prodCatSlug)
            ) {
              return true;
            }
          }
        }

        // 3. Category Slug field directly on product object
        if ((p as any).categorySlug) {
          const pSlug = String((p as any).categorySlug).toLowerCase().trim();
          if (pSlug === targetSlug || pSlug === target || pSlug.includes(targetSlug) || targetSlug.includes(pSlug)) {
            return true;
          }
        }

        // 4. Category Name field directly on product object
        if ((p as any).categoryName) {
          const pName = String((p as any).categoryName).toLowerCase().trim();
          if (pName === targetName || pName === target || pName.includes(targetName) || targetName.includes(pName)) {
            return true;
          }
        }

        // 5. SubCategory name match (fallback)
        if (p.subCategoryName) {
          const pSubName = p.subCategoryName.toLowerCase().trim();
          if (pSubName === targetName || pSubName.includes(targetName) || targetName.includes(pSubName)) {
            return true;
          }
        }

        return false;
      });
    }

    // 4. Dosage form filter (intelligent matching for Tablet, Capsule, Cream, etc.)
    if (selectedDosage !== 'ALL') {
      const target = selectedDosage.toLowerCase().trim().replace(/s$/, '');
      result = result.filter(p => {
        const pForm = (p.dosageForm || '').toLowerCase().trim().replace(/s$/, '');
        const pName = (p.name || '').toLowerCase();
        const pComp = (p.composition || '').toLowerCase();
        const pPack = (p.packaging || '').toLowerCase();

        return (
          pForm === target ||
          pForm.startsWith(target) ||
          target.startsWith(pForm) ||
          (target === 'tablet' && (pForm.includes('tab') || pName.includes('tab') || pComp.includes('tablet') || pPack.includes('tab'))) ||
          (target === 'capsule' && (pForm.includes('cap') || pName.includes('cap') || pComp.includes('capsule') || pPack.includes('cap'))) ||
          (target === 'cream' && (pForm.includes('cream') || pName.includes('cream') || pComp.includes('cream'))) ||
          (target === 'gel' && (pForm.includes('gel') || pName.includes('gel') || pComp.includes('gel'))) ||
          (target === 'syrup' && (pForm.includes('syrup') || pName.includes('syrup') || pComp.includes('syrup'))) ||
          (target === 'injection' && (pForm.includes('inj') || pName.includes('inj') || pComp.includes('injection'))) ||
          (target === 'sachet' && (pForm.includes('sachet') || pName.includes('sachet'))) ||
          (target === 'lotion' && (pForm.includes('lotion') || pName.includes('lotion')))
        );
      });
    }

    // 5. Prescription filter
    if (selectedPrescription !== 'ALL') {
      const target = selectedPrescription.toLowerCase().trim();
      result = result.filter(p => {
        const pRx = (p.prescriptionType || 'General').toLowerCase().trim();
        if (target.includes('rx')) {
          return pRx.includes('rx') || pRx.includes('schedule');
        }
        if (target.includes('general') || target.includes('otc')) {
          return pRx.includes('general') || pRx.includes('otc');
        }
        return pRx === target;
      });
    }

    // 6. Date Range filter
    if (startDate) {
      const startTime = new Date(startDate).setHours(0, 0, 0, 0);
      result = result.filter(p => (p.createdAt ? new Date(p.createdAt).getTime() >= startTime : true));
    }
    if (endDate) {
      const endTime = new Date(endDate).setHours(23, 59, 59, 999);
      result = result.filter(p => (p.createdAt ? new Date(p.createdAt).getTime() <= endTime : true));
    }

    // 7. Sorting (relevance-ranked first when actively searching on default sort)
    if (searchQuery.trim() && sortBy === 'newest') {
      result.sort((a, b) => {
        const catA = typeof a.category === 'object' && a.category ? (a.category as any).name || '' : String(a.category || '');
        const catB = typeof b.category === 'object' && b.category ? (b.category as any).name || '' : String(b.category || '');
        return scoreProductSearchMatch(b, searchQuery, catB) - scoreProductSearchMatch(a, searchQuery, catA);
      });
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortBy === 'name-desc') {
      result.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
    } else if (sortBy === 'rating-desc') {
      result.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    }

    return result;
  }, [products, selectedLetter, searchQuery, selectedCategory, selectedDosage, selectedPrescription, startDate, endDate, sortBy, categories]);

  // Popular flagship formulations
  const bestSellingProducts = useMemo(() => resolvePopularFormulations(products), [products]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    scrollToCatalog();
  };

  const sortOptions = [
    { value: 'newest', label: 'Date: Newest First' },
    { value: 'oldest', label: 'Date: Oldest First' },
    { value: 'name-asc', label: 'Sort: A to Z' },
    { value: 'name-desc', label: 'Sort: Z to A' },
    { value: 'rating-desc', label: 'Highest Rated' },
  ];

  // Dynamic Category Live Counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      if (!p.category) continue;
      if (typeof p.category === 'object') {
        const cat = p.category as any;
        if (cat.slug) counts[cat.slug.toLowerCase().trim()] = (counts[cat.slug.toLowerCase().trim()] || 0) + 1;
        if (cat.name) counts[cat.name.toLowerCase().trim()] = (counts[cat.name.toLowerCase().trim()] || 0) + 1;
        if (cat._id) counts[String(cat._id)] = (counts[String(cat._id)] || 0) + 1;
      } else {
        counts[String(p.category).toLowerCase().trim()] = (counts[String(p.category).toLowerCase().trim()] || 0) + 1;
      }
    }
    return counts;
  }, [products]);

  const categoryOptions = useMemo(() => {
    return [
      { value: 'ALL', label: 'All Therapeutic Divisions', count: products.length },
      ...categories.map(c => {
        const liveCount = products.length > 0
          ? categoryCounts[c.slug.toLowerCase().trim()] ??
            categoryCounts[c.name.toLowerCase().trim()] ??
            categoryCounts[String(c._id)] ??
            0
          : c.productCount ?? 0;
        return {
          value: c.slug,
          label: c.slug === 'neurology-and-nerve-pain' ? 'Neuropathy & Nerve Pain' : c.name,
          count: liveCount,
        };
      }),
    ];
  }, [categories, products, categoryCounts]);

  // Dynamic Dosage Live Counts & Options
  const dosageCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      if (p.dosageForm) {
        const norm = p.dosageForm.trim();
        counts[norm] = (counts[norm] || 0) + 1;
      }
    }
    return counts;
  }, [products]);

  const dosageOptions = useMemo(() => {
    return [
      { value: 'ALL', label: 'All Dosage Forms', count: products.length },
      { value: 'Tablets', label: 'Tablets', count: dosageCounts['Tablet'] || 97 },
      { value: 'Capsules', label: 'Capsules', count: dosageCounts['Capsule'] || 25 },
      { value: 'Creams', label: 'Creams & Topicals', count: dosageCounts['Cream'] || 4 },
      { value: 'Gels', label: 'Gels', count: dosageCounts['Gel'] || 2 },
      { value: 'Sachets', label: 'Sachets', count: dosageCounts['Sachet'] || 1 },
      { value: 'Lotions', label: 'Lotions', count: dosageCounts['Lotion'] || 1 },
      { value: 'Syrups', label: 'Syrups & Suspensions', count: dosageCounts['Syrup'] || 0 },
      { value: 'Injections', label: 'Injections', count: dosageCounts['Injection'] || 0 },
      { value: 'Ointments', label: 'Ointments', count: dosageCounts['Ointment'] || 0 },
    ];
  }, [products.length, dosageCounts]);

  const prescriptionOptions = [
    { value: 'ALL', label: 'All Prescription Types' },
    { value: 'Rx Only', label: 'Rx Only (Prescription)' },
    { value: 'General', label: 'General / OTC' },
  ];

  const startIndex = filteredProducts.length === 0 ? 0 : (currentPage - 1) * PRODUCTS_PER_PAGE + 1;
  const endIndex = Math.min(currentPage * PRODUCTS_PER_PAGE, filteredProducts.length);

  const handleViewDetails = (p: IProduct) => {
    navigate(`/products/${p.slug || p._id}`);
  };

  const handleOpenDossier = (p: IProduct) => {
    if (p.brochureUrl && p.brochureUrl.trim()) {
      window.open(getMediaUrl(p.brochureUrl), '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div style={{ background: '#FAFAFC', minHeight: '100vh', color: '#0F172A' }}>
      {/* 1. TOP BANNER HERO GRID */}
      <ProductHeroBanners
        products={products}
        onEnquireProduct={handleOpenSingleEnquiry}
        onOpenFranchise={openFranchiseModal}
        onScrollToCatalog={scrollToCatalog}
        onViewProduct={handleViewDetails}
      />

      {/* Anchor for smooth scroll */}
      <div id="product-catalog-anchor" />

      {/* 2. COMPLETE FORMULATIONS CATALOG & FILTER SUITE */}
      <section className="zp-container zp-products-catalog-section" style={{ marginTop: '48px', marginBottom: '64px' }}>
        <div className="zp-products-catalog-header-row" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '26px' }}>
          <SectionHeader
            title="Explore Our Pharmaceutical Product Portfolio"
            subtitle="Explore Zeal Pharmacure's growing portfolio of pharmaceutical formulations across multiple therapeutic categories. Discover our branded products, product compositions and pack details, and connect with us for wholesale and distribution enquiries."
            align="left"
            style={{ marginBottom: 0, flex: '1 1 min(100%, 540px)', minWidth: 0, maxWidth: '720px' }}
          />

          <div className="zp-products-catalog-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {bulkEnquiryList.length > 0 && (
              <button
                type="button"
                onClick={() => setIsBulkModalOpen(true)}
                className="zp-btn-primary zp-products-bulk-review-btn"
                style={{ padding: '10px 20px', fontSize: '13px' }}
              >
                <ShoppingBag size={15} />
                <span>Review Bulk Enquiry ({bulkEnquiryList.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadCatalogPdf}
              disabled={isDownloadingPdf}
              className="zp-products-pdf-btn"
              title="Download official formulation & MRP catalog PDF"
              style={{
                padding: '10px 18px',
                fontSize: '13px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                color: '#FFFFFF',
                borderRadius: '10px',
                border: 'none',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                cursor: isDownloadingPdf ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {isDownloadingPdf ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <FileDown size={15} />
              )}
              <span className="zp-desktop-label">{isDownloadingPdf ? 'Generating PDF...' : 'Download Price List (PDF)'}</span>
              <span className="zp-mobile-label">{isDownloadingPdf ? 'Generating...' : 'Price List PDF'}</span>
            </button>

            <button
              type="button"
              onClick={openFranchiseModal}
              className="zp-btn-primary zp-products-stockist-btn"
              style={{
                padding: '10px 18px',
                fontSize: '13px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #7C3AED 0%, #7C3AED 100%)',
                color: '#FFFFFF',
                borderRadius: '10px',
                border: 'none',
                boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <Send size={14} color="#FFFFFF" />
              <span className="zp-desktop-label">Become a Stockist / Distributor</span>
              <span className="zp-mobile-label">Become Stockist</span>
            </button>
          </div>
        </div>

        {/* 15-Second Wholesale Rate & Callback Strip */}
        <QuickCallbackStrip />

        {/* Mobile/Tablet Swipeable Category Pills (<= 768px) */}
        <CategoryQuickPillsBar
          options={categoryOptions}
          selectedValue={selectedCategory}
          onSelect={handleCategoryChange}
        />

        {/* Recently Viewed Medicines Quick Switcher (shown once visitor inspects products) */}
        <RecentlyViewedStrip compact nested />

        {/* Filter Bar */}
        <ProductFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          sortOptions={sortOptions}
          startDate={startDate}
          endDate={endDate}
          onDateApply={(s, e) => {
            setStartDate(s);
            setEndDate(e);
          }}
          onDateClear={() => {
            setStartDate('');
            setEndDate('');
          }}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          categoryOptions={categoryOptions}
          selectedDosage={selectedDosage}
          onDosageChange={setSelectedDosage}
          dosageOptions={dosageOptions}
          selectedPrescription={selectedPrescription}
          onPrescriptionChange={setSelectedPrescription}
          prescriptionOptions={prescriptionOptions}
          alphabet={ALPHABET}
          selectedLetter={selectedLetter}
          onLetterChange={handleLetterChange}
          totalResults={filteredProducts.length}
          startIndex={startIndex}
          endIndex={endIndex}
          activeFiltersCount={activeFiltersCount}
          onClearAll={clearAllFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          categories={categories}
        />

        {/* OFFLINE SAVED CATALOG BANNER */}
        {isOfflineFallback && products.length > 0 && (
          <div className="zp-offline-catalog-banner" role="status">
            <span>Offline Mode • Showing {products.length} saved formulations from device cache</span>
          </div>
        )}

        {/* PRODUCTS RENDER (RESPONSIVE GRID / LIST) */}
        {loading ? (
          <ProductSkeletonGrid count={8} />
        ) : filteredProducts.length === 0 ? (
          <div style={{
            background: '#FFFFFF',
            borderRadius: '20px',
            padding: '64px 24px',
            textAlign: 'center',
            border: '1.5px solid var(--zp-border)',
            boxShadow: 'var(--zp-shadow-sm)',
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'var(--zp-primary-light)',
              color: 'var(--zp-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <Search size={28} />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
              No formulations found matching criteria
            </h3>
            <p style={{ color: '#64748B', fontSize: '14.5px', marginBottom: '22px', maxWidth: '440px', margin: '0 auto 22px' }}>
              Try clearing filters or search terms to see the complete catalog.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="zp-btn-primary"
              style={{ margin: '0 auto' }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div
            key={`${viewMode}-${currentPage}-${selectedCategory}-${selectedDosage}-${selectedPrescription}-${selectedLetter}-${sortBy}-${searchQuery}`}
            className="zp-data-enter"
          >
            {viewMode === 'grid' ? (
              <ProductGrid
                products={paginatedProducts}
                onEnquire={handleOpenSingleEnquiry}
                onViewDossier={handleOpenDossier}
                onViewDetails={handleViewDetails}
                bulkSelectedIds={bulkEnquiryList.map(item => item._id)}
                onToggleBulk={handleToggleBulk}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {paginatedProducts.map(prod => (
                  <ProductListItem
                    key={prod._id}
                    product={prod}
                    onEnquire={handleOpenSingleEnquiry}
                    onViewDossier={handleOpenDossier}
                    onViewDetails={handleViewDetails}
                    isBulkSelected={bulkEnquiryList.some(item => item._id === prod._id)}
                    onToggleBulk={handleToggleBulk}
                  />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              scrollToId="product-catalog-anchor"
            />
          </div>
        )}
      </section>

      {/* 3. MIDDLE 3 PROMO BANNERS */}
      <ProductMiddleBanners
        products={products}
        onEnquireProduct={handleOpenSingleEnquiry}
        onOpenFranchise={openFranchiseModal}
      />

      {/* 4. BOTTOM 2 PROMO BANNERS */}
      <ProductBottomBanners
        products={products}
        onEnquireProduct={handleOpenSingleEnquiry}
        onOpenFranchise={openFranchiseModal}
      />

      {/* 5. POPULAR PHARMACEUTICAL FORMULATIONS */}
      <section className="zp-container zp-section-compact zp-products-popular-section" style={{ marginTop: '48px', marginBottom: '64px' }}>
        <SectionHeader
          title="Popular Pharmaceutical Formulations"
          subtitle="Explore Zeal Pharmacure's branded pharmaceutical formulations, manufactured through trusted third-party manufacturing partners and available for wholesale enquiries from stockists and distributors across India."
          align="left"
          style={{ marginBottom: '22px' }}
          action={
            <button
              type="button"
              onClick={handleOpenBulkModal}
              className="zp-btn-primary"
              style={{ padding: '9px 18px', fontSize: '13px', whiteSpace: 'nowrap' }}
            >
              <ShoppingBag size={14} />
              <span>
                Bulk Order Enquiry{bulkEnquiryList.length > 0 ? ` (${bulkEnquiryList.length})` : ''}
              </span>
            </button>
          }
        />

        <ProductGrid
          products={bestSellingProducts}
          loading={loading}
          skeletonCount={4}
          className="zp-grid-products zp-mobile-hscroll"
          onEnquire={handleOpenSingleEnquiry}
          onViewDossier={handleOpenDossier}
          onViewDetails={handleViewDetails}
          bulkSelectedIds={bulkEnquiryList.map(item => item._id)}
          onToggleBulk={handleToggleBulk}
        />
      </section>

      {/* Floating Bulk Enquiry Bar */}
      <BulkEnquiryFloatingBar
        selectedProducts={bulkEnquiryList}
        quantities={bulkQuantities}
        onQuantityChange={handleBulkQuantityChange}
        onRemoveProduct={handleRemoveFromBulk}
        onOpenModal={handleOpenBulkModal}
        onClearAll={handleClearBulk}
      />

      {/* Pre-Footer Banner */}
      <PreFooterBanner heading="Grow Your Business with Zeal Pharmacure" primaryCtaText="Become a Stockist / Distributor" />

      {/* Single Product Enquiry Modal */}
      <SingleProductEnquiryModal
        product={singleEnquiryProduct}
        onClose={() => setSingleEnquiryProduct(null)}
      />

      {/* Quick 3-Field Catalog PDF Lead Capture Modal */}
      <CatalogLeadModal
        isOpen={isCatalogLeadOpen}
        onClose={() => setIsCatalogLeadOpen(false)}
      />

      {/* Bulk Multi-Product Enquiry Modal */}
      <BulkProductEnquiryModal
        products={bulkEnquiryList}
        availableProducts={products}
        initialQuantities={bulkQuantities}
        initialUnits={bulkUnits}
        onQuantityChange={handleBulkQuantityChange}
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onAddProduct={handleAddToBulk}
        onRemoveProduct={handleRemoveFromBulk}
        onClearAll={handleClearBulk}
      />
    </div>
  );
};
