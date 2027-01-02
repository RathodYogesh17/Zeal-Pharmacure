import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, X, PhoneCall, ArrowRight, Pill, ChevronRight, Sparkles } from 'lucide-react';
import type { IProduct } from '../../types';
import { productService } from '../../api/productService';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { buildWhatsAppBusinessUrl, readOfflineCache, readTimedCache, writeTimedCache } from '../../utils/pharmaUtils';
import { resolveProductIndicationMeta, scoreProductSearchMatch } from '../../utils/productSeoRules.js';
import { getOptimizedProductImageUrl } from '../../utils/mediaUtils';

const PRODUCT_CACHE_KEY = 'zeal_products_cache_v2';

const getCategoryLabel = (category: IProduct['category']): string => {
  if (!category) return '';
  return typeof category === 'string' ? category : category.name || '';
};

const getTelHref = (rawPhone?: string): string => {
  const digits = (rawPhone || '+919909160190').replace(/[^0-9+]/g, '');
  return `tel:${digits || '+919909160190'}`;
};

const renderHighlightedText = (text: string, query: string): React.ReactNode => {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="zp-global-search-mark">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
};

const QUICK_MOBILE_PILLS: Array<{ label: string; to: string; matchPath?: string; matchSearch?: string }> = [
  { label: 'All Medicines', to: '/products', matchPath: '/products' },
  { label: 'Fever & Cold', to: '/medicines/fever-and-cold', matchPath: '/medicines/fever-and-cold' },
  { label: 'Cardiac & BP', to: '/medicines/cardiac-care', matchPath: '/medicines/cardiac-care' },
  { label: 'Diabetic', to: '/medicines/diabetic-care', matchPath: '/medicines/diabetic-care' },
  { label: 'Ortho & Pain', to: '/medicines/ortho-and-pain-relief', matchPath: '/medicines/ortho-and-pain-relief' },
  { label: 'Derma', to: '/medicines/derma-care', matchPath: '/medicines/derma-care' },
  { label: 'Gastro', to: '/medicines/gastro-care', matchPath: '/medicines/gastro-care' },
  { label: 'Syrups', to: '/products?search=Syrup', matchSearch: 'syrup' },
  { label: 'Tablets', to: '/products?search=Tablet', matchSearch: 'tablet' },
];

/**
 * Sticky mobile/tablet (<= 768px) instant medicine search bar with 1-tap call shortcut
 * and swipeable 1-thumb quick therapy pills.
 * Hidden on desktop via .zp-global-search-bar CSS so desktop layout remains untouched.
 */
export const GlobalProductSearchBar: React.FC = () => {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { settings } = useSiteSettings();

  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<IProduct[]>(() => {
    const cached = readTimedCache<IProduct[]>(PRODUCT_CACHE_KEY) || readOfflineCache<IProduct[]>(PRODUCT_CACHE_KEY);
    return Array.isArray(cached) ? cached : [];
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasFetchedRef = useRef(false);

  const ensureProductsLoaded = async () => {
    if (hasFetchedRef.current) return;
    const cached = readTimedCache<IProduct[]>(PRODUCT_CACHE_KEY);
    const isValidCache = Array.isArray(cached) && cached.length > 6 && cached[0]?._id !== 'prod-1';
    if (isValidCache && cached) {
      setProducts(cached);
      hasFetchedRef.current = true;
      return;
    }

    hasFetchedRef.current = true;
    setIsLoading(true);
    try {
      const res = await productService.getProducts({ limit: 1000, sort: 'name' });
      const fresh = res?.products || [];
      if (fresh.length > 0) {
        setProducts(fresh);
        writeTimedCache(PRODUCT_CACHE_KEY, fresh);
      }
    } catch {
      const offline = readOfflineCache<IProduct[]>(PRODUCT_CACHE_KEY);
      if (Array.isArray(offline) && offline.length > 0 && offline[0]?._id !== 'prod-1') {
        setProducts(offline);
      } else {
        hasFetchedRef.current = false;
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const trimmedQuery = query.trim();

  const matches = useMemo(() => {
    if (trimmedQuery.length < 2) return [];
    const scored: Array<{ item: IProduct; score: number }> = [];
    for (const p of products) {
      const s = scoreProductSearchMatch(p, trimmedQuery, getCategoryLabel(p.category));
      if (s > 0) {
        scored.push({ item: p, score: s });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 6).map((entry) => entry.item);
  }, [products, trimmedQuery]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setIsOpen(false);
    if (!trimmedQuery) {
      navigate('/products');
      return;
    }
    navigate(`/products?search=${encodeURIComponent(trimmedQuery)}`);
  };

  const handleSelectProduct = (slug: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/products/${slug}`);
  };

  const showDropdown = isOpen && trimmedQuery.length >= 2;
  const showQuickPills =
    pathname === '/' ||
    pathname === '/products' ||
    pathname.startsWith('/products/category/') ||
    pathname.startsWith('/medicines/');
  const activeSearchLower = new URLSearchParams(search).get('search')?.toLowerCase().trim() || '';

  return (
    <div ref={containerRef} className="zp-global-search-bar" role="search" aria-label="Quick Medicine Search">
      {showDropdown && (
        <div
          className="zp-global-search-backdrop"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="container zp-global-search-inner">
        <form onSubmit={handleSubmit} className="zp-global-search-form">
          <Search size={16} className="zp-global-search-icon" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onFocus={() => {
              setIsOpen(true);
              void ensureProductsLoaded();
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              if (products.length === 0) void ensureProductsLoaded();
            }}
            placeholder="Search medicine, salt, fever, bukhar..."
            className="zp-global-search-input"
            aria-label="Search medicines, salts, or dosage forms"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="zp-global-search-clear"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
          <button
            type="submit"
            className={`zp-global-search-submit ${trimmedQuery ? 'has-query' : ''}`}
            aria-label="Search products"
          >
            <ArrowRight size={15} strokeWidth={2.5} />
          </button>
        </form>

        <a
          href={getTelHref(settings.phone || settings.salesHelpline)}
          className="zp-global-call-chip"
          aria-label="Call Zeal Pharmacure Sales Helpline"
          title="Call Sales Helpline"
        >
          <PhoneCall size={14} strokeWidth={2.3} />
          <span>Call</span>
        </a>
      </div>

      {showQuickPills && (
        <div className="container zp-quick-pills-strip" role="navigation" aria-label="Quick Categories">
          <div className="zp-quick-pills-scroll">
            {QUICK_MOBILE_PILLS.map((pill) => {
              const isPillActive = pill.matchSearch
                ? pathname === '/products' && activeSearchLower === pill.matchSearch
                : pill.matchPath === '/products'
                  ? pathname === '/products' && !activeSearchLower
                  : pathname === pill.matchPath;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    navigate(pill.to);
                  }}
                  className={`zp-quick-strip-pill ${isPillActive ? 'is-active' : ''}`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showDropdown && (
        <div className="zp-global-search-dropdown" role="listbox" aria-label="Matching Medicines">
          {isLoading && matches.length === 0 ? (
            <div className="zp-global-search-empty">Searching product catalog...</div>
          ) : matches.length > 0 ? (
            <>
              <div className="zp-global-search-hdr">
                <span className="zp-global-search-hdr-title">
                  <Sparkles size={12} />
                  <span>Top Matches</span>
                  <span className="zp-global-search-hdr-count">{matches.length}</span>
                </span>
                <button
                  type="button"
                  className="zp-global-search-hdr-link"
                  onClick={() => {
                    setIsOpen(false);
                    navigate(`/products?search=${encodeURIComponent(trimmedQuery)}`);
                  }}
                >
                  <span>See All</span>
                  <ArrowRight size={12} />
                </button>
              </div>

              <div className="zp-global-search-list">
                {matches.map((item) => {
                  const thumbUrl = getOptimizedProductImageUrl(item.featuredImage, 'card', '/favicon-96x96.png');
                  const categoryName = getCategoryLabel(item.category);
                  const mrpLabel =
                    typeof item.mrp === 'number' && item.mrp > 0 ? `MRP ₹${item.mrp}` : '';
                  const subText =
                    item.composition ||
                    item.genericName ||
                    resolveProductIndicationMeta(item, categoryName).primaryUse;
                  return (
                    <button
                      key={item._id || item.slug}
                      type="button"
                      className="zp-global-search-item"
                      onClick={() => handleSelectProduct(item.slug)}
                    >
                      <img
                        src={thumbUrl}
                        alt={item.name}
                        className="zp-global-search-thumb"
                        loading="lazy"
                        width={42}
                        height={42}
                      />
                      <div className="zp-global-search-meta">
                        <div className="zp-global-search-top-line">
                          <span className="zp-global-search-name">
                            {renderHighlightedText(item.name, trimmedQuery)}
                          </span>
                          {item.dosageForm && (
                            <span className="zp-global-search-pill">{item.dosageForm}</span>
                          )}
                        </div>
                        <span className="zp-global-search-sub">
                          {subText}
                          {mrpLabel ? ` • ${mrpLabel}` : ''}
                        </span>
                      </div>
                      <ChevronRight size={15} className="zp-global-search-chevron" />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="zp-global-search-view-all"
                onClick={() => {
                  setIsOpen(false);
                  navigate(`/products?search=${encodeURIComponent(trimmedQuery)}`);
                }}
              >
                <Search size={13} />
                <span>View all results for &ldquo;{trimmedQuery}&rdquo;</span>
                <ArrowRight size={14} />
              </button>
            </>
          ) : (
            <div className="zp-global-search-empty-card">
              <div className="zp-global-search-empty-icon" aria-hidden="true">
                <Pill size={18} />
              </div>
              <div className="zp-global-search-empty-title">
                No match found for &ldquo;{trimmedQuery}&rdquo;
              </div>
              <p className="zp-global-search-empty-sub">
                Try another salt/brand or ask our dispatch desk directly.
              </p>
              <div className="zp-global-search-empty-actions">
                <button
                  type="button"
                  className="zp-global-search-empty-btn is-catalog"
                  onClick={() => {
                    setIsOpen(false);
                    navigate('/products');
                  }}
                >
                  <span>Browse Catalog</span>
                  <ArrowRight size={13} />
                </button>
                <a
                  href={buildWhatsAppBusinessUrl(
                    settings.whatsappNumber || settings.phone || '+919909160190',
                    `Hello Zeal Pharmacure! Do you supply a medicine or salt matching "${trimmedQuery}"?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zp-global-search-empty-btn is-wa"
                  onClick={() => setIsOpen(false)}
                >
                  <span>Ask on WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
