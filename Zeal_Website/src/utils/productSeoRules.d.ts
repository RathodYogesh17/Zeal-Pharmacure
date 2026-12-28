import type { IProduct } from '../types';

export interface ProductIndicationMeta {
  primaryUse: string;
  usesSummary: string;
  keywordsList: string[];
  hinglishTags: string[];
  hinglishSummary: string;
  allKeywords: string[];
}

export interface ProductSeoMetaResult {
  title: string;
  description: string;
  keywords: string;
  primaryUse: string;
  usesSummary: string;
  keywordsList: string[];
  hinglishSummary: string;
  allKeywords: string[];
  packDisplay: string;
}

export function resolvePackDisplayText(product: Partial<IProduct> | null | undefined): string;

export function resolveProductIndicationMeta(
  product: Partial<IProduct> | null | undefined,
  categoryName?: string
): ProductIndicationMeta;

export function buildProductImageAltText(
  product: Partial<IProduct> | null | undefined,
  categoryName?: string,
  suffix?: string
): string;

export function buildProductSeoMeta(
  product: Partial<IProduct> | null | undefined,
  categoryName?: string
): ProductSeoMetaResult;

export function scoreProductSearchMatch(
  product: Partial<IProduct> | null | undefined,
  rawQuery: string,
  categoryName?: string
): number;

export function matchesProductSearchQuery(
  product: Partial<IProduct> | null | undefined,
  rawQuery: string,
  categoryName?: string
): boolean;
