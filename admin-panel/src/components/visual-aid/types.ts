export type VisualAidTheme = 'purple' | 'navy' | 'emerald' | 'teal';

export type VisualAidPageLayout = 'auto' | 'single' | 'multi';

export interface IVisualAidConfig {
  theme: VisualAidTheme;
  pageLayout?: VisualAidPageLayout; // 'auto': smart auto-fit (1 page default, 2 if extended)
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
  purple: {
    primary: '#6828DC',       // Zeal Corporate Purple (Primary Brand)
    primaryLight: '#F5F3FF',
    primaryBorder: '#DDD6FE',
    accent: '#7C3AED',
    badgeBg: '#EDE9FE',
    badgeText: '#6D28D9',
    headerBg: '#5B21B6',
    headerText: '#FFFFFF',
  },
  navy: {
    primary: '#1E3A8A',       // Clinical Royal Navy
    primaryLight: '#EFF6FF',
    primaryBorder: '#BFDBFE',
    accent: '#2563EB',
    badgeBg: '#DBEAFE',
    badgeText: '#1D4ED8',
    headerBg: '#1E3A8A',
    headerText: '#FFFFFF',
  },
  emerald: {
    primary: '#065F46',       // Therapeutic Emerald Green
    primaryLight: '#ECFDF5',
    primaryBorder: '#A7F3D0',
    accent: '#059669',
    badgeBg: '#D1FAE5',
    badgeText: '#065F46',
    headerBg: '#064E3B',
    headerText: '#FFFFFF',
  },
  teal: {
    primary: '#115E59',        // Pharmaceutical Deep Teal
    primaryLight: '#F0FDFA',
    primaryBorder: '#99F6E4',
    accent: '#0D9488',
    badgeBg: '#CCFBF1',
    badgeText: '#0F766E',
    headerBg: '#134E4A',
    headerText: '#FFFFFF',
  },
};
