export interface IPharmaGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface IPharmaGuideLink {
  label: string;
  to: string;
}

export interface IPharmaGuideFaq {
  q: string;
  a: string;
}

export interface IPharmaGuide {
  slug: string;
  routePath: string;
  badge: string;
  category: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  title: string;
  h1: string;
  description: string;
  keywords: string;
  intro: string;
  sections: IPharmaGuideSection[];
  relatedLinks: IPharmaGuideLink[];
  faqs: IPharmaGuideFaq[];
}

export const PHARMA_GUIDES: IPharmaGuide[];

export function findPharmaGuide(slug: string | undefined): IPharmaGuide | null;
