import type { IProduct } from '../../types';

export type VisualAidTheme = 'navy' | 'emerald' | 'purple' | 'teal';

export interface IVisualAidConfig {
  theme: VisualAidTheme;
  showMrp: boolean;
  showRatings: boolean;
  showAngleGallery: boolean;
  showSafetyMatrix: boolean;
  showDosageTimeline: boolean;
  customClinicalNotes?: string;
  customMoa?: string;
  targetAudience: 'HCP' | 'STOCKIST' | 'ALL';
}

export interface VisualAidThemeColors {
  primary: string;
  primaryLight: string;
  primaryBorder: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  headerBg: string;
  headerText: string;
}

export const VISUAL_AID_THEMES: Record<VisualAidTheme, VisualAidThemeColors> = {
  navy: {
    primary: '#1E1B4B',       // Deep Royal Navy
    primaryLight: '#EEF2FF',
    primaryBorder: '#C7D2FE',
    accent: '#4338CA',
    badgeBg: '#E0E7FF',
    badgeText: '#3730A3',
    headerBg: '#1E1B4B',
    headerText: '#FFFFFF',
  },
  emerald: {
    primary: '#065F46',      // Clinical Emerald Green
    primaryLight: '#ECFDF5',
    primaryBorder: '#A7F3D0',
    accent: '#059669',
    badgeBg: '#D1FAE5',
    badgeText: '#065F46',
    headerBg: '#064E3B',
    headerText: '#FFFFFF',
  },
  purple: {
    primary: '#6828DC',       // Zeal Corporate Purple
    primaryLight: '#F5F3FF',
    primaryBorder: '#DDD6FE',
    accent: '#7C3AED',
    badgeBg: '#EDE9FE',
    badgeText: '#6D28D9',
    headerBg: '#4C1D95',
    headerText: '#FFFFFF',
  },
  teal: {
    primary: '#115E59',        // Therapeutic Deep Teal
    primaryLight: '#F0FDFA',
    primaryBorder: '#99F6E4',
    accent: '#0D9488',
    badgeBg: '#CCFBF1',
    badgeText: '#0F766E',
    headerBg: '#134E4A',
    headerText: '#FFFFFF',
  },
};
