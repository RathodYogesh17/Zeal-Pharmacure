import React from 'react';
import { Pill, Sparkles, Droplets, Syringe } from 'lucide-react';
import type { IJobOpening, IProduct } from '../types';

export const VERIFIED_CORPORATE_ADDRESS =
  '7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam, Surat – 395010, Gujarat, India';

export const VERIFIED_GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/Fyn1U464AMUPgTPH7';

export const VERIFIED_GOOGLE_MAPS_EMBED_URL =
  'https://www.google.com/maps?q=21.1979532,72.8670327&z=16&output=embed';

export const buildWhatsAppBusinessUrl = (phone: string, message: string): string => {
  const digits = (phone || '').replace(/[^0-9]/g, '');
  const waPhone = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
};

export const PACK_UNIT_OPTIONS = [
  { value: 'Boxes', label: 'Boxes' },
  { value: 'Strips', label: 'Strips' },
  { value: 'Bottles / Syrup', label: 'Bottles / Syrup' },
  { value: 'Tablets / Capsules', label: 'Tablets / Capsules' },
  { value: 'Vials / Injections', label: 'Vials / Injections' },
  { value: 'Tubes', label: 'Tubes (Ointment/Gel)' },
  { value: 'Cartons', label: 'Cartons' },
];

export interface StockDisplayConfig {
  label: 'In Stock' | 'Limited Stock' | 'Out of Stock' | 'On Request';
  dotColor: string;
  badgeBg: string;
  badgeBorder: string;
  textColor: string;
}

export const getProductStockDisplay = (availabilityStatus?: string | null): StockDisplayConfig => {
  switch ((availabilityStatus || '').toUpperCase()) {
    case 'AVAILABLE':
    case 'IN_STOCK':
      return {
        label: 'In Stock',
        dotColor: '#10B981',
        badgeBg: '#ECFDF5',
        badgeBorder: '#A7F3D0',
        textColor: '#047857',
      };
    case 'LIMITED_STOCK':
      return {
        label: 'Limited Stock',
        dotColor: '#F59E0B',
        badgeBg: '#FFFBEB',
        badgeBorder: '#FDE68A',
        textColor: '#B45309',
      };
    case 'OUT_OF_STOCK':
      return {
        label: 'Out of Stock',
        dotColor: '#EF4444',
        badgeBg: '#FEF2F2',
        badgeBorder: '#FECACA',
        textColor: '#DC2626',
      };
    case 'ON_REQUEST':
    case 'COMING_SOON':
    case 'DISCONTINUED':
    default:
      return {
        label: 'On Request',
        dotColor: '#6366F1',
        badgeBg: '#EEF2FF',
        badgeBorder: '#C7D2FE',
        textColor: '#4338CA',
      };
  }
};

export const DEFAULT_CACHE_TTL_MS = 10 * 60 * 1000;

export const readTimedCache = <T,>(key: string, ttlMs = DEFAULT_CACHE_TTL_MS): T | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - Number(ts) < ttlMs && data) {
      return data as T;
    }
  } catch {
    // Ignore invalid/blocked storage
  }
  return null;
};

/** Reads cached payload ignoring TTL expiry for offline / fallback rendering. */
export const readOfflineCache = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as T;
    if (parsed && parsed.data) return parsed.data as T;
  } catch {
    // Ignore invalid/blocked storage
  }
  return null;
};

export const writeTimedCache = <T,>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore storage quota errors
  }
};

export const resolveProductCategory = (
  product?: Partial<IProduct> | null
): { categoryName: string; categorySlug: string } => {
  if (!product) {
    return { categoryName: 'Therapeutic Formulations', categorySlug: '' };
  }
  const categoryName =
    typeof product.category === 'object' && product.category?.name
      ? product.category.name
      : product.subCategoryName
        ? product.subCategoryName
        : product.therapeuticClass
          ? product.therapeuticClass
          : typeof product.category === 'string' &&
              product.category &&
              !product.category.match(/^[0-9a-fA-F]{24}$/)
            ? product.category
            : product.dosageForm
              ? `${product.dosageForm} Formulation`
              : 'Therapeutic Formulations';

  const categorySlug =
    typeof product.category === 'object' && product.category?.slug
      ? product.category.slug
      : typeof product.category === 'string' && !product.category.match(/^[0-9a-fA-F]{24}$/)
        ? product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        : product.subCategoryName
          ? product.subCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          : '';

  return { categoryName, categorySlug };
};

/**
 * Normalizes an image reference so gallery deduplication detects matching paths/URLs cleanly.
 */
const normalizeMediaCompareKey = (url?: string | null): string => {
  if (!url || typeof url !== 'string') return '';
  return url.trim().split('?')[0].split('#')[0].replace(/^https?:\/\/[^/]+/i, '').replace(/^\/+/, '').toLowerCase();
};

/**
 * Returns up to 4 distinct extra packaging/gallery image URLs excluding featuredImage and duplicates.
 */
export const getDistinctGalleryUrls = (product?: Partial<IProduct> | null): string[] => {
  if (!product || !Array.isArray(product.mediaGallery)) return [];
  const featuredRaw =
    typeof product.featuredImage === 'string'
      ? product.featuredImage
      : (product.featuredImage as { url?: string } | null)?.url || '';
  const seen = new Set<string>();
  if (featuredRaw) {
    seen.add(normalizeMediaCompareKey(featuredRaw));
  }

  const distinct: string[] = [];
  for (const item of product.mediaGallery) {
    if (!item) continue;
    const rawUrl = typeof item === 'string' ? item : item?.url;
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) continue;
    const key = normalizeMediaCompareKey(rawUrl);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    distinct.push(rawUrl.trim());
    if (distinct.length >= 4) break;
  }
  return distinct;
};

export const getProductPackDisplay = (
  packaging?: string | null,
  packSize?: { value?: number; unit?: string } | null
): string => {
  if (packaging && packaging.trim()) return packaging.trim();
  if (packSize?.value && packSize?.unit) return `${packSize.value} ${packSize.unit}`;
  if (packSize?.unit) return packSize.unit;
  return 'Pack details on request';
};

const BULK_STORAGE_KEY = 'zp_bulk_enquiry_state_v1';

export interface StoredBulkSelection<TProduct = any> {
  products: TProduct[];
  quantities: Record<string, number>;
  units: Record<string, string>;
}

export const loadBulkSelectionState = <TProduct = any>(): StoredBulkSelection<TProduct> => {
  try {
    const raw = sessionStorage.getItem(BULK_STORAGE_KEY);
    if (!raw) return { products: [], quantities: {}, units: {} };
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      quantities: parsed.quantities && typeof parsed.quantities === 'object' ? parsed.quantities : {},
      units: parsed.units && typeof parsed.units === 'object' ? parsed.units : {},
    };
  } catch {
    return { products: [], quantities: {}, units: {} };
  }
};

export const saveBulkSelectionState = <TProduct = any>(state: StoredBulkSelection<TProduct>): void => {
  try {
    sessionStorage.setItem(BULK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
};

export const toggleBulkSelectionItem = <TProduct extends { _id: string }>(
  prev: TProduct[],
  product: TProduct
): TProduct[] => {
  const exists = prev.some((item) => item._id === product._id);
  return exists ? prev.filter((item) => item._id !== product._id) : [...prev, product];
};

export const buildProductShareLines = (productUrl: string, phone: string): string[] => [
  `*ZEAL PHARMACURE*`,
  `Product Details & Wholesale Distribution Information:`,
  ``,
  `🔗 ${productUrl}`,
  ``,
  `📍 Surat, Gujarat Operations`,
  `📞 Stockist & Distribution Desk: ${phone}`,
];

export interface DosageFormConfig {
  name: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties; className?: string }>;
  badgeBg: string;
  badgeBorder: string;
  badgeColor: string;
}

export const getDosageFormDetails = (dosageForm?: string): DosageFormConfig => {
  const form = (dosageForm || '').toLowerCase();
  if (form.includes('capsule') || form.includes('cap')) {
    return {
      name: 'Capsule',
      icon: Pill,
      badgeBg: '#FAF5FF',
      badgeBorder: '#E9D5FF',
      badgeColor: '#7C3AED',
    };
  }
  if (form.includes('cream') || form.includes('gel') || form.includes('ointment')) {
    return {
      name: 'Topical',
      icon: Sparkles,
      badgeBg: '#EFF6FF',
      badgeBorder: '#BFDBFE',
      badgeColor: '#2563EB',
    };
  }
  if (form.includes('syrup') || form.includes('suspension') || form.includes('drops') || form.includes('liquid') || form.includes('lotion')) {
    return {
      name: 'Liquid',
      icon: Droplets,
      badgeBg: '#ECFDF5',
      badgeBorder: '#A7F3D0',
      badgeColor: '#059669',
    };
  }
  if (form.includes('inj') || form.includes('injection')) {
    return {
      name: 'Injectable',
      icon: Syringe,
      badgeBg: '#FFF7ED',
      badgeBorder: '#FED7AA',
      badgeColor: '#EA580C',
    };
  }
  return {
    name: 'Tablet',
    icon: Pill,
    badgeBg: '#FAF5FF',
    badgeBorder: '#DDD6FE',
    badgeColor: '#7C3AED',
  };
};

export interface B2BValidationData {
  fullName?: string;
  name?: string;
  phone: string;
  email: string;
  city: string;
  state: string;
}

export const validateB2BCustomerFields = (
  data: B2BValidationData,
  fallbackUser?: { name?: string; phone?: string; email?: string } | null
): {
  isValid: boolean;
  errors: { fullName?: string; phone?: string; email?: string; city?: string; state?: string };
  sanitized: { effectiveName: string; cleanPhone: string; effectiveEmail: string };
} => {
  const errors: { fullName?: string; phone?: string; email?: string; city?: string; state?: string } = {};

  const effectiveName = (data.fullName || data.name || '').trim() || fallbackUser?.name || '';
  if (!effectiveName) {
    errors.fullName = 'Full name is required';
  } else if (effectiveName.length < 2) {
    errors.fullName = 'Name must be at least 2 characters';
  }

  const effectivePhone = data.phone.trim() || fallbackUser?.phone || '';
  const rawDigits = effectivePhone.replace(/[\s\-\(\)\+]/g, '');
  const withoutCountry = rawDigits.length === 12 && rawDigits.startsWith('91') ? rawDigits.slice(2) : rawDigits;
  const cleanPhone = withoutCountry.length === 11 && withoutCountry.startsWith('0') ? withoutCountry.slice(1) : withoutCountry;
  if (!rawDigits) {
    errors.phone = 'Mobile number is required';
  } else if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number';
  }

  const effectiveEmail = data.email.trim() || fallbackUser?.email || '';
  if (!effectiveEmail) {
    errors.email = 'Email address is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!data.city.trim()) errors.city = 'City / Headquarters is required';
  if (!data.state.trim()) errors.state = 'State is required';

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      effectiveName,
      cleanPhone,
      effectiveEmail,
    },
  };
};

export const hasProductDossier = (product?: Partial<IProduct> | null): boolean =>
  Boolean(product?.brochureUrl && product.brochureUrl.trim());

export const getProductTherapeuticCategoryLabel = (product: Partial<IProduct>): string => {
  const name = (product.name || '').toUpperCase();
  const comp = (product.composition || '').toLowerCase();

  if (name.includes('ACEBROZ-AC') || (comp.includes('acebrophylline') && comp.includes('acetylcysteine'))) {
    return 'Respiratory Care';
  }
  if (name.includes('ACLOZ-MR') || (comp.includes('aceclofenac') && comp.includes('chlorzoxazone'))) {
    return 'Pain Management & Muscle Relaxant';
  }
  if (name.includes('ACLOZ-SP') || (comp.includes('aceclofenac') && comp.includes('serratiopeptidase'))) {
    return 'Pain & Inflammation';
  }
  if (name.includes('AMLOAL-AT') || (comp.includes('amlodipine') && comp.includes('atenolol'))) {
    return 'Cardiovascular Care';
  }
  if (name.includes('MULTIVTAZ')) {
    return 'Dermatology & Trichology';
  }

  if (typeof product.category === 'object' && product.category?.name) {
    return product.category.name;
  }
  if (product.therapeuticClass) return product.therapeuticClass;
  if (product.subCategoryName) return product.subCategoryName;
  if (typeof product.category === 'string' && !/^[0-9a-fA-F]{24}$/.test(product.category)) {
    return product.category;
  }
  return '';
};

const POPULAR_PRODUCT_KEYS = ['ACEBROZ-AC', 'ACLOZ-MR', 'ACLOZ-SP', 'AMLOAL-AT'];

export const resolvePopularFormulations = (products: IProduct[]): IProduct[] => {
  if (!products || products.length === 0) return [];
  const picked: IProduct[] = [];
  const usedIds = new Set<string>();

  for (const key of POPULAR_PRODUCT_KEYS) {
    const match = products.find(
      (p) => !usedIds.has(p._id) && (p.name || '').toUpperCase().includes(key)
    );
    if (match) {
      picked.push(match);
      usedIds.add(match._id);
    }
  }

  for (const p of products) {
    if (picked.length >= 4) break;
    if (!usedIds.has(p._id)) {
      picked.push(p);
      usedIds.add(p._id);
    }
  }

  return picked;
};

export const CAREER_DEPARTMENTS = [
  'Sales & Marketing',
  'Business Development',
  'Accounts & Administration',
  'Warehouse & Logistics',
  'Pharmacy & Quality Check',
] as const;

export const PHARMACIST_VERIFIED_RESPONSIBILITIES = [
  'Sales & Purchase Management',
  'Manufacture Coordination',
  'Product & Order Management',
  'Logistics Management & Documentation',
  'Supplier & Payment Coordination',
  'Administrative Management',
];

export const PHARMACIST_VERIFIED_ELIGIBILITY = [
  'Good Communication & Coordination Skill',
  'Knowledge of MS Excel, MS Word and Email communication',
  'Strong organisational and multitasking abilities',
  'Basic understanding of sales, purchase and logistics operations',
  'Good follow-up, negotiation and problem-solving skills',
  'Ability to manage responsibilities independently',
];

export const stripHtmlTags = (val?: string): string => {
  if (!val) return '';
  return val
    .replace(/<li\b[^>]*>/gi, '\n• ')
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
};

const cleanJobListItems = (items?: string[]): string[] =>
  (items || [])
    .map((item) => stripHtmlTags(item).replace(/^[\s•\-*]+/, '').trim())
    .filter(Boolean);

export const normalizeJobOpeningDisplay = (job: IJobOpening): IJobOpening => {
  const isPharmacist = (job.title || '').trim().toLowerCase() === 'pharmacist';
  const cleanedLocation =
    job.location && job.location.trim() && !job.location.includes('7015')
      ? job.location.trim()
      : 'Surat, Gujarat, India';
  const cleanedDescription = stripHtmlTags(job.description);
  const cleanedResponsibilities = cleanJobListItems(job.responsibilities);
  const cleanedRequirements = cleanJobListItems(job.requirements);

  if (!isPharmacist) {
    return {
      ...job,
      location: cleanedLocation,
      description: cleanedDescription,
      responsibilities: cleanedResponsibilities,
      requirements: cleanedRequirements,
    };
  }

  return {
    ...job,
    title: job.title?.trim() || 'Pharmacist',
    department: job.department?.trim() || 'Pharmacy & Quality Check',
    openingsCount: job.openingsCount && job.openingsCount > 0 ? job.openingsCount : 1,
    jobType: job.jobType || 'FULL_TIME',
    experienceRequired: job.experienceRequired?.trim() || '1–2 Years',
    location: cleanedLocation,
    qualificationRequired:
      job.qualificationRequired?.trim() ||
      'B.Pharma / D.Pharma (State Pharmacy Council License)',
    responsibilities:
      cleanedResponsibilities.length > 0
        ? cleanedResponsibilities
        : PHARMACIST_VERIFIED_RESPONSIBILITIES,
    requirements:
      cleanedRequirements.length > 0
        ? cleanedRequirements
        : PHARMACIST_VERIFIED_ELIGIBILITY,
    description:
      cleanedDescription ||
      'We are looking for a qualified and responsible Pharmacist to support pharmaceutical documentation, inventory management, procurement coordination and quality-related operations at Zeal Pharmacure. The role involves coordinating with approved third-party manufacturing partners and supporting product quality documentation and distribution activities.',
  };
};

export interface IRecentlyViewedItem {
  _id: string;
  slug: string;
  name: string;
  dosageForm?: string;
  packaging?: string;
  composition?: string;
  featuredImage?: string | null;
  categoryName?: string;
  viewedAt: number;
}

export const RECENTLY_VIEWED_STORAGE_KEY = 'zeal_recently_viewed_v1';
const MAX_RECENTLY_VIEWED = 8;

export const recordRecentlyViewedProduct = (product?: Partial<IProduct> | null): void => {
  if (!product?.slug || !product?.name) return;
  try {
    const existing = readRecentlyViewedProducts();
    const { categoryName } = resolveProductCategory(product);
    const nextItem: IRecentlyViewedItem = {
      _id: String(product._id || product.slug),
      slug: product.slug,
      name: product.name,
      dosageForm: product.dosageForm,
      packaging: product.packaging,
      composition: product.composition || product.genericName,
      featuredImage: product.featuredImage || null,
      categoryName,
      viewedAt: Date.now(),
    };
    const deduped = existing.filter(
      (item) => item.slug !== nextItem.slug && item._id !== nextItem._id
    );
    localStorage.setItem(
      RECENTLY_VIEWED_STORAGE_KEY,
      JSON.stringify([nextItem, ...deduped].slice(0, MAX_RECENTLY_VIEWED))
    );
  } catch {
    // Ignore storage quota or blocked localStorage
  }
};

export const readRecentlyViewedProducts = (excludeSlug?: string): IRecentlyViewedItem[] => {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const clean = parsed.filter(
      (item): item is IRecentlyViewedItem => Boolean(item && item.slug && item.name)
    );
    if (!excludeSlug) return clean;
    const normalized = excludeSlug.toLowerCase();
    return clean.filter((item) => item.slug.toLowerCase() !== normalized);
  } catch {
    return [];
  }
};

export const clearRecentlyViewedProducts = (): void => {
  try {
    localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
  } catch {
    // Ignore blocked localStorage
  }
};

export interface ISaltToken {
  label: string;
  searchTerm: string;
}

const SALT_NOISE_REGEX =
  /\b(ip|bp|usp|nf|eq\.?\s*to|equivalent\s+to|elemental|coated|sustained\s+release|extended\s+release|delayed\s+release|softgel|soft\s+gelatin|tablets?|capsules?|creams?|gels?|syrups?|lotions?|injections?|sachets?|ointments?|drops?|solutions?|suspensions?|w\/w|w\/v|v\/v)\b/gi;

const SALT_STRENGTH_REGEX = /\b\d+(?:\.\d+)?\s*(?:mg|mcg|ug|gm|g|ml|l|iu|%|billion|million|crores?|lakh)?\b/gi;

/**
 * Extracts distinct active molecule/salt tokens from a composition string
 * for internal cross-linking (/products?search=<molecule>).
 */
export const extractSaltTokens = (composition?: string | null): ISaltToken[] => {
  if (!composition || !composition.trim()) return [];
  const rawParts = composition.split(/\s*[+,;&|]\s*|\s+with\s+/i);
  const seen = new Set<string>();
  const tokens: ISaltToken[] = [];

  for (const part of rawParts) {
    const cleaned = part
      .replace(/\([^)]*\)/g, ' ')
      .replace(SALT_STRENGTH_REGEX, ' ')
      .replace(SALT_NOISE_REGEX, ' ')
      .replace(/[:\-–—/.]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (cleaned.length < 4 || cleaned.length > 48) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tokens.push({ label: cleaned, searchTerm: cleaned });
    if (tokens.length >= 6) break;
  }

  return tokens;
};

/**
 * Shares a product dossier link using the native mobile Web Share sheet when available,
 * falling back to opening WhatsApp share with prefilled composition & canonical URL.
 */
export const shareProductCatalogLink = async (product: {
  name: string;
  slug?: string;
  _id?: string;
  composition?: string;
  genericName?: string;
  dosageForm?: string;
}): Promise<void> => {
  const pathSegment = product.slug || product._id || '';
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://zealpharmacure.com';
  const shareUrl = `${origin}/products/${encodeURIComponent(pathSegment)}`;
  const compositionLine = product.composition || product.genericName || product.dosageForm || '';
  const shareText = compositionLine
    ? `*${product.name}* (${compositionLine}) — Zeal Pharmacure`
    : `*${product.name}* — Zeal Pharmacure`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `${product.name} | Zeal Pharmacure`,
        text: shareText,
        url: shareUrl,
      });
      return;
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
    }
  }

  window.open(
    `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`,
    '_blank',
    'noopener,noreferrer'
  );
};
