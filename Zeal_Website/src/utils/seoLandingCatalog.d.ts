import type { IProduct } from '../types';

export type SeoLandingKind = 'stockist' | 'therapy';

export interface ISeoLandingFaq {
  q: string;
  a: string;
}

export interface ISeoLandingPageConfig {
  kind: SeoLandingKind;
  slug: string;
  routePath: string;
  badge: string;
  h1: string;
  title: string;
  description: string;
  keywords: string;
  intro: string;
  cities?: string[];
  highlights: string[];
  searchTerms: string[];
  faqs: ISeoLandingFaq[];
}

export const SEO_LANDING_PAGES: ISeoLandingPageConfig[];

export function findSeoLandingPage(
  kind: SeoLandingKind | string,
  slug: string | undefined
): ISeoLandingPageConfig | null;

export function filterProductsForLanding(
  products: IProduct[],
  landing: ISeoLandingPageConfig | null
): IProduct[];
