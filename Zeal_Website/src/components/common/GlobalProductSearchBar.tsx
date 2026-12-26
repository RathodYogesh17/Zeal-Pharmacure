import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, X, PhoneCall, ArrowRight, Pill } from 'lucide-react';
import type { IProduct } from '../../types';
import { productService } from '../../api/productService';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { readTimedCache, writeTimedCache } from '../../utils/pharmaUtils';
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

/**
 * Sticky mobile/tablet (<= 768px) instant medicine search bar with 1-tap call shortcut.
 * Hidden on desktop via .zp-global-search-bar CSS so desktop layout remains untouched.
 */
export const GlobalProductSearchBar: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { settings } = useSiteSettings();

  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<IProduct[]>(() => {
    const cached = readTimedCache<IProduct[]>(PRODUCT_CACHE_KEY);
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
      hasFetchedRef.current = false;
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
    const q = trimmedQuery.toLowerCase();
    const list: IProduct[] = [];
    for (const p of products) {
      const haystack = `${p.name || ''} ${p.genericName || ''} ${p.composition || ''} ${p.dosageForm || ''} ${getCategoryLabel(p.category)}`.toLowerCase();
      if (haystack.includes(q)) {
        list.push(p);
        if (list.length >= 6) break;
      }
    }
    return list;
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

  return (
    <div ref={containerRef} className="zp-global-search-bar" role="search" aria-label="Quick Medicine Search">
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
            placeholder="Search medicine, salt, or tablet..."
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
          <button type="submit" className="zp-global-search-submit" aria-label="Search products">
            Find
          </button>
        </form>

        <a
          href={getTelHref(settings.phone || settings.salesHelpline)}
          className="zp-global-call-chip"
          aria-label="Call Zeal Pharmacure Sales Helpline"
          title="Call Sales Helpline"
        >
          <PhoneCall size={15} strokeWidth={2.3} />
          <span>Call</span>
        </a>
      </div>

      {isOpen && trimmedQuery.length >= 2 && (
        <div className="zp-global-search-dropdown" role="listbox" aria-label="Matching Medicines">
          {isLoading && matches.length === 0 ? (
            <div className="zp-global-search-empty">Searching product catalog...</div>
          ) : matches.length > 0 ? (
            <>
              {matches.map((item) => {
                const thumbUrl = getOptimizedProductImageUrl(item.featuredImage, 'card', '/favicon-96x96.png');
                const categoryName = getCategoryLabel(item.category);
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
                      width={38}
                      height={38}
                    />
                    <div className="zp-global-search-meta">
                      <span className="zp-global-search-name">{item.name}</span>
                      <span className="zp-global-search-sub">
                        {item.composition || item.genericName || categoryName}
                      </span>
                    </div>
                    {item.dosageForm && (
                      <span className="zp-global-search-pill">{item.dosageForm}</span>
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                className="zp-global-search-view-all"
                onClick={() => {
                  setIsOpen(false);
                  navigate(`/products?search=${encodeURIComponent(trimmedQuery)}`);
                }}
              >
                <span>View all results for &ldquo;{trimmedQuery}&rdquo;</span>
                <ArrowRight size={14} />
              </button>
            </>
          ) : (
            <div className="zp-global-search-empty">
              <Pill size={15} />
              <span>No exact match for &ldquo;{trimmedQuery}&rdquo;. Press Find to browse catalog.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
