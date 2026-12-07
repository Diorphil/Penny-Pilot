export type ThemeName = 'light' | 'dark';

export type ThemeColors = {
  bg: string;
  card: string;
  border: string;
  text: string;
  textSecondary: string;
  primary: string;
  onPrimary: string;
  income: string;
  expense: string;
  warning: string;
  inputBg: string;
  errorBg: string;
  warningBg: string;
  track: string;
  overlay: string;
};

// Colours come from the Phase 2 design system (Part B, section B.1).
export const COLORS: Record<ThemeName, ThemeColors> = {
  light: {
    bg: '#F5F8FB',
    card: '#FFFFFF',
    border: '#DDE3EA',
    text: '#14202B',
    textSecondary: '#5B6B7A',
    primary: '#1B3A5C',
    onPrimary: '#FFFFFF',
    income: '#1E8E5A',
    expense: '#C62F2F',
    warning: '#D98E04',
    inputBg: '#FFFFFF',
    errorBg: '#FDECEC',
    warningBg: '#FFF8E1',
    track: '#E3E9F0',
    overlay: 'rgba(20, 32, 43, 0.55)',
  },
  dark: {
    bg: '#0F1720',
    card: '#18222E',
    border: '#2A3746',
    text: '#EAF0F6',
    textSecondary: '#9AA9B8',
    primary: '#6FA3E0',
    onPrimary: '#0F1720',
    income: '#4CC38A',
    expense: '#F0706B',
    warning: '#F0B040',
    inputBg: '#18222E',
    errorBg: '#3A1D1F',
    warningBg: '#3A3014',
    track: '#2A3746',
    overlay: 'rgba(0, 0, 0, 0.65)',
  },
};
