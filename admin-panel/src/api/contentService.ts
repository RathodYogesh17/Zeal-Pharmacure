import { request } from './apiClient';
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
  headOfficeAddress: '7015 - A, 7TH FLOOR, BTM, NEAR SITANAGAR CHOWK, PUNAGAM, SURAT-395010 (Gujarat)',
  plantAddress: '7015 - A, 7TH FLOOR, BTM, NEAR SITANAGAR CHOWK, PUNAGAM, SURAT-395010 (Gujarat)',
  workingHours: '',
  gstNumber: '24AAACZ1234F1Z5',
  drugLicenseNumber: '20B-123456 / 21B-123456',
  primaryCtaText: 'Enquire Now',
  primaryCtaLink: '/contact',
};

export const fallbackBanners: IBannerItem[] = [
  {
    id: 'banner-1',
    title: 'Become an Authorized Stockist with Zeal Pharmacure',
    subtitle: 'Partner with Zeal Pharmacure to access a growing portfolio of quality pharmaceutical formulations, competitive wholesale opportunities and dedicated distribution support across India.',
    badge: 'WHO-GMP & DCGI COMPLIANT BULK DISTRIBUTION',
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
  companyStory: 'Zeal Pharmaceuticals is an ISO 9001:2015 and WHO-GMP compliant pharmaceutical enterprise dedicated to enhancing human healthcare through cutting-edge formulation sciences, rigorous clinical standards, and nationwide stockists distribution partnerships.',
  mission: 'To provide high-quality, affordable and clinically reliable pharmaceutical formulations while building trusted relationships with doctors, healthcare professionals and distribution partners through ethical business practices.',
  vision: 'To become a trusted pharmaceutical marketing and distribution company across India, recognized for quality formulations, reliable supply chains, strong stockist partnerships and excellence in healthcare distribution.',
  directorName: 'Board of Directors',
  directorTitle: 'Executive Leadership, Zeal Pharmaceuticals',
  directorMessage: 'At Zeal Pharma, quality is never an accident; it is always the result of high intention, sincere effort, intelligent direction, and skillful execution. We welcome ambitious pharma entrepreneurs to grow with us.',
  stats: [
    { label: 'Approved Formulations', value: '250+', icon: 'Pill' },
    { label: 'Active Stockist Partners', value: '650+', icon: 'Users' },
    { label: 'States & UTs Covered', value: '22+', icon: 'MapPin' },
    { label: 'WHO-GMP Certified', value: '100%', icon: 'ShieldCheck' },
  ],
};

export const fallbackFaqTitle = 'Common Questions About Zeal Pharma';
export const fallbackFaqDescription = 'Find answers about becoming an authorized stockist or distributor, product availability, wholesale orders, business requirements and partnership support.';

export const fallbackFaqs: IFaqItem[] = [
  {
    id: 'faq-1',
    category: 'Stockists Distribution',
    question: 'Does Zeal Pharmaceuticals provide exclusive Stockists Distribution rights?',
    answer: 'Zeal Pharmacure offers stockist and distribution opportunities across eligible territories. Territory allocation and exclusivity, where applicable, are subject to company approval and a formal distribution agreement.',
    sortOrder: 1,
  },
  {
    id: 'faq-2',
    category: 'Eligibility & Licenses',
    question: 'What legal documents are mandatory to apply for Stockists Distribution?',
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
];

export const fallbackCertifications: ICertificationItem[] = [
  {
    id: 'who-gmp',
    title: 'WHO-GMP Certification',
    code: 'GMP/FDCA/WHO-COMPLIANT',
    issuer: 'Food and Drugs Control Administration (FDCA)',
    validUntil: 'Permanent / Ongoing Compliance',
    description: 'Certified for adherence to international World Health Organization Good Manufacturing Practices for solid orals, liquids, and topical formulations.',
  },
  {
    id: 'iso-9001',
    title: 'ISO 9001:2015 Quality Management System',
    code: 'ISO-QMS-9001',
    issuer: 'International Organization for Standardization',
    validUntil: 'Current',
    description: 'Certified QMS covering pharmaceutical design, formulation development, quality control testing, and national logistics.',
  },
  {
    id: 'glp',
    title: 'Good Laboratory Practices (GLP)',
    code: 'GLP-LAB-STABILITY',
    issuer: 'National Quality Council',
    validUntil: 'Current',
    description: 'Fully equipped analytical testing laboratory featuring modern HPLC, dissolution testing apparatus, and microbiological incubators.',
  },
  {
    id: 'schedule-m',
    title: 'Schedule M Compliance',
    code: 'SCH-M/DRUGS-COSMETICS-ACT',
    issuer: 'State Drug Regulatory Authority',
    validUntil: 'Current',
    description: 'Strict compliance with Indian Drugs & Cosmetics Act Schedule M requirements for cleanrooms, AHUs, and sterile water systems.',
  },
];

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
