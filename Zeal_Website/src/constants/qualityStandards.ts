import type { ICertificationItem } from '../types';

export interface QualityStandardDefinition {
  id: string;
  matchTokens: string[];
  title: string;
  description: string;
  actionLabel: 'View Certificate' | 'View Licence Details';
}

export const PLACEHOLDER_CERT_TOKENS = [
  '123456',
  'GMP/FDCA/WHO-COMPLIANT',
  'ISO-QMS-9001',
  'GLP-LAB-STABILITY',
  'SCH-M/DRUGS-COSMETICS-ACT',
];

export const QUALITY_STANDARDS: QualityStandardDefinition[] = [
  {
    id: 'who-gmp-partners',
    matchTokens: ['who-gmp', 'gmp', 'manufacturing'],
    title: 'WHO-GMP Manufacturing Partners',
    description:
      'Our pharmaceutical products are manufactured through WHO-GMP certified third-party manufacturing partners, supporting quality-focused production and reliable product supply.',
    actionLabel: 'View Certificate',
  },
  {
    id: 'iso-9001',
    matchTokens: ['iso', '9001'],
    title: 'ISO 9001:2015 Certified',
    description:
      'Our quality management system is certified under ISO 9001:2015, reflecting our commitment to structured quality management and continuous improvement.',
    actionLabel: 'View Certificate',
  },
  {
    id: 'regulatory-compliant',
    matchTokens: ['regulatory', 'product', 'compliant'],
    title: 'Regulatory-Compliant Products',
    description:
      'Our pharmaceutical products are marketed in accordance with applicable drug regulatory requirements and relevant product permissions.',
    actionLabel: 'View Certificate',
  },
  {
    id: 'valid-drug-licence',
    matchTokens: ['drug', 'licence', 'license', '20b', '21b'],
    title: 'Valid Drug Licence',
    description:
      'Operating under applicable drug sale licences issued by the competent Drug Control Authority.',
    actionLabel: 'View Licence Details',
  },
  {
    id: 'fssai-registered',
    matchTokens: ['fssai'],
    title: 'FSSAI Registered',
    description:
      'Registered under applicable FSSAI requirements for relevant food, nutraceutical and health supplement business activities.',
    actionLabel: 'View Licence Details',
  },
];

export const isGenuineCertificationRecord = (
  item?: ICertificationItem | null
): item is ICertificationItem => {
  if (!item) return false;
  const rawNum = (item.certificateNumber || item.code || '').trim();
  const hasRealNumber =
    Boolean(rawNum) &&
    !PLACEHOLDER_CERT_TOKENS.some((tok) => rawNum.toUpperCase().includes(tok));
  const hasRealDocument = Boolean(item.documentUrl && item.documentUrl.trim());
  return hasRealNumber || hasRealDocument;
};

export const findVerifiedCertificationRecord = (
  certifications: ICertificationItem[] | undefined,
  matchTokens: string[]
): ICertificationItem | null => {
  if (!Array.isArray(certifications) || certifications.length === 0) return null;
  const match = certifications.find((c) => {
    const hay = `${c.id || ''} ${c.title || ''}`.toLowerCase();
    return matchTokens.some((t) => hay.includes(t)) && isGenuineCertificationRecord(c);
  });
  return match || null;
};
