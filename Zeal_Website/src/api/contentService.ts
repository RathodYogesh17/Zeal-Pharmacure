import { request } from './apiClient';
import { QUALITY_STANDARDS } from '../constants/qualityStandards';
import type { ICmsItem, ISiteSettings, IBannerItem, IFaqItem, ICertificationItem, IAboutContent } from '../types';

export const fallbackContactInfo: ISiteSettings = {
  companyName: 'Zeal Pharmacure',
  tagline: 'A Legacy of Better Healthcare',
  logoUrl: 'https://res.cloudinary.com/dll2ppcmu/image/upload/v1791789054/zeal-pharma/logos/czdkyvkh1vtp3bgqd9il.png',
  phone: '+91 9909160190',
  salesHelpline: '+91 9909160190',
  hrHelpline: '+91 9909160190',
  email: 'zealpharmacure@gmail.com',
  salesEmail: 'zealpharmacure@gmail.com',
  whatsappNumber: '+91 9909160190',
  headOfficeAddress: '7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam, Surat – 395010, Gujarat, India',
  plantAddress: '7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam, Surat – 395010, Gujarat, India',
  workingHours: '',
  gstNumber: '',
  drugLicenseNumber: '',
  primaryCtaText: 'Enquire Now',
  primaryCtaLink: '/contact',
};

export const fallbackBanners: IBannerItem[] = [
  {
    id: 'banner-1',
    title: 'Become an Authorized Stockist with Zeal Pharmacure',
    subtitle: 'Partner with Zeal Pharmacure to access a growing portfolio of quality pharmaceutical formulations, competitive wholesale opportunities and dedicated distribution support across India.',
    badge: 'QUALITY-FOCUSED WHOLESALE & STOCKIST DISTRIBUTION',
    imageUrl: '',
    ctaText: 'Become a Stockist',
    ctaLink: '/contact',
    secondaryCtaText: 'Explore Products',
    secondaryCtaLink: '/products',
    isActive: true,
  },
  {
    id: 'banner-2',
    title: 'Reliable Pharmaceutical Supply for Growing Distribution Businesses',
    subtitle: 'Access a wide range of pharmaceutical formulations with organized inventory management, reliable dispatch and distribution support.',
    badge: 'PAN-INDIA DISTRIBUTION NETWORK',
    imageUrl: '',
    ctaText: 'Explore Our Products',
    ctaLink: '/products',
    secondaryCtaText: 'Become a Stockist',
    secondaryCtaLink: '/contact',
    isActive: true,
  },
  {
    id: 'banner-3',
    title: 'Grow Your Pharmaceutical Business with Dedicated Partner Support',
    subtitle: 'Strengthen your market presence with promotional materials, product information resources and marketing support designed to help our distribution partners grow.',
    badge: 'PARTNER GROWTH & MARKETING SUPPORT',
    imageUrl: '',
    ctaText: 'Request Partner Support',
    ctaLink: '/contact',
    secondaryCtaText: 'View Our Products',
    secondaryCtaLink: '/products',
    isActive: true,
  },
];

export const fallbackAbout: IAboutContent = {
  companyStory: 'Zeal Pharmacure is a pharmaceutical marketing and distribution company based in Surat, Gujarat, working with quality-focused manufacturing partners and nationwide stockist distribution networks.',
  mission: 'To provide high-quality, affordable and clinically reliable pharmaceutical formulations while building trusted relationships with doctors, healthcare professionals and distribution partners through ethical business practices.',
  vision: 'To become a trusted pharmaceutical marketing and distribution company across India, recognized for quality formulations, reliable supply chains, strong stockist partnerships and excellence in healthcare distribution.',
  directorName: 'Leadership Team',
  directorTitle: 'Zeal Pharmacure',
  directorMessage: 'At Zeal Pharmacure, we are committed to making quality-focused pharmaceutical products accessible through a reliable distribution network. We believe in building long-term partnerships with stockists and distributors through consistent product quality, dependable supply and ethical business practices. Together, we aim to grow while contributing to better healthcare accessibility.',
  stats: [
    { label: 'Pharmaceutical Formulations', value: '130+', icon: 'Pill' },
    { label: 'Location', value: 'Surat, Gujarat', icon: 'MapPin' },
  ],
};

export const fallbackFaqTitle = 'Common Questions About Zeal Pharmacure';
export const fallbackFaqDescription = 'Find answers about becoming an authorized stockist or distributor, product availability, wholesale orders, business requirements and partnership support.';

export const PRODUCT_BULK_PURCHASE_FAQ: IFaqItem = {
  id: 'faq-6',
  category: 'Individual & Bulk Orders',
  question: 'Can I purchase individual products or place bulk orders without becoming a stockist?',
  answer:
    'Yes. Product availability and purchase requirements can be discussed with our business team. Buyers can contact us for individual product enquiries, multiple-product requirements and bulk pharmaceutical supply, subject to applicable sales terms.',
  sortOrder: 6,
};

export const fallbackFaqs: IFaqItem[] = [
  {
    id: 'faq-1',
    category: 'Stockist Distribution',
    question: 'Does Zeal Pharmacure provide exclusive Stockist Distribution rights?',
    answer: 'Zeal Pharmacure offers stockist and distribution opportunities across eligible territories. Territory allocation and exclusivity, where applicable, are subject to company approval and a formal distribution agreement.',
    sortOrder: 1,
  },
  {
    id: 'faq-2',
    category: 'Eligibility & Licenses',
    question: 'What legal documents are mandatory to apply for Stockist Distribution?',
    answer: 'Applicants may be required to provide valid business registration details, applicable wholesale drug licence, GST registration, PAN and other relevant business documents. Final requirements depend on the business category and applicable regulations.',
    sortOrder: 2,
  },
  {
    id: 'faq-3',
    category: 'Order & Dispatch',
    question: 'How quickly are orders dispatched after confirmation?',
    answer: 'Orders are processed after confirmation and applicable payment or credit approval. Dispatch timelines depend on product availability, order quantity and delivery location. Our team will share the expected dispatch schedule.',
    sortOrder: 3,
  },
  {
    id: 'faq-4',
    category: 'Promotional Support',
    question: 'What promotional inputs and marketing collaterals are provided?',
    answer: 'Depending on the partnership arrangement, eligible stockists may receive product catalogues, promotional materials, product information and marketing support to help develop their local business.',
    sortOrder: 4,
  },
  {
    id: 'faq-5',
    category: 'Order & Dispatch',
    question: 'What is the minimum initial order value for becoming a stockist?',
    answer: 'Initial order requirements depend on the selected product portfolio and business arrangement. Contact our business development team to understand the applicable minimum order value and wholesale pricing.',
    sortOrder: 5,
  },
  PRODUCT_BULK_PURCHASE_FAQ,
];

export const mergeContactFaqs = (cmsFaqs?: IFaqItem[]): IFaqItem[] => {
  const source = cmsFaqs && cmsFaqs.length > 0 ? cmsFaqs : fallbackFaqs;
  const hasBulkFaq = source.some((item) =>
    (item.question || '').toLowerCase().includes('without becoming a stockist')
  );
  return hasBulkFaq ? source : [...source, PRODUCT_BULK_PURCHASE_FAQ];
};

export const fallbackCertifications: ICertificationItem[] = QUALITY_STANDARDS.map((item) => ({
  id: item.id,
  title: item.title,
  issuer: '',
  validUntil: '',
  description: item.description,
}));

export const contentService = {
  async getPublicContentList(): Promise<ICmsItem[]> {
    try {
      const res = await request<ICmsItem[]>('/content');
      return res.data || [];
    } catch {
      return [];
    }
  },

  async getContentByKey<T = any>(key: string): Promise<T | null> {
    try {
      const res = await request<ICmsItem>(`/content/${key}`);
      return res.data?.content as T;
    } catch {
      return null;
    }
  },

  async getAllContentAdmin(): Promise<ICmsItem[]> {
    const res = await request<ICmsItem[]>('/content/admin/all');
    return res.data || [];
  },

  async updateContent(key: string, payload: { title?: string; content: any; isActive?: boolean }): Promise<ICmsItem> {
    const res = await request<ICmsItem>(`/content/${key}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
