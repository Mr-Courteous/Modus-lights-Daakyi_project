/**
 * DAAKYI CompaaS Color System
 * Professional color palette optimized for compliance clarity and accessibility
 */

export const DAAKYI_COLORS = {
  // Primary - Deep Cerulean: Intelligence, stability, and control
  primary: '#2563EB',
  primaryHover: '#1D4ED8',
  primaryLight: '#3B82F6',
  primaryDark: '#1E40AF',

  // Secondary - Ash Grey: Neutral tone for structure (Updated for WCAG 2.1 AA compliance)
  secondary: '#6B7280', // Fixed: Now meets 4.5:1 contrast ratio for accessibility
  secondaryHover: '#5B6470',
  secondaryLight: '#9CA3AF',
  secondaryDark: '#4B5563',

  // Accent - Governance Green: Trust and success
  accent: '#16A34A',
  accentHover: '#15803D',
  accentLight: '#22C55E',
  accentDark: '#166534',

  // Background - Off-White: Clean, readable background
  background: '#FAFAFA',
  backgroundAlt: '#F9FAFB',
  backgroundCard: '#FFFFFF',

  // Error/Alert - Signal Red: Warnings and errors
  error: '#EF4444',
  errorHover: '#DC2626',
  errorLight: '#F87171',
  errorDark: '#B91C1C',

  // Text - Charcoal Black: Optimal legibility
  text: '#0F172A',
  textSecondary: '#374151',
  textMuted: '#6B7280',
  textLight: '#9CA3AF',

  // Additional utility colors
  white: '#FFFFFF',
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  shadow: 'rgba(15, 23, 42, 0.1)',
  
  // Status colors
  success: '#16A34A',
  warning: '#F59E0B',
  info: '#2563EB',
  
  // Gradients
  gradients: {
    primary: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
    success: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
    muted: 'linear-gradient(135deg, #F9FAFB 0%, #F3F4F6 100%)'
  }
};

// Tailwind CSS custom color configuration
export const TAILWIND_COLORS = {
  'daakyi-primary': DAAKYI_COLORS.primary,
  'daakyi-primary-hover': DAAKYI_COLORS.primaryHover,
  'daakyi-primary-light': DAAKYI_COLORS.primaryLight,
  'daakyi-primary-dark': DAAKYI_COLORS.primaryDark,
  
  'daakyi-secondary': DAAKYI_COLORS.secondary,
  'daakyi-secondary-hover': DAAKYI_COLORS.secondaryHover,
  'daakyi-secondary-light': DAAKYI_COLORS.secondaryLight,
  'daakyi-secondary-dark': DAAKYI_COLORS.secondaryDark,
  
  'daakyi-accent': DAAKYI_COLORS.accent,
  'daakyi-accent-hover': DAAKYI_COLORS.accentHover,
  'daakyi-accent-light': DAAKYI_COLORS.accentLight,
  'daakyi-accent-dark': DAAKYI_COLORS.accentDark,
  
  'daakyi-background': DAAKYI_COLORS.background,
  'daakyi-background-alt': DAAKYI_COLORS.backgroundAlt,
  'daakyi-background-card': DAAKYI_COLORS.backgroundCard,
  
  'daakyi-error': DAAKYI_COLORS.error,
  'daakyi-error-hover': DAAKYI_COLORS.errorHover,
  'daakyi-error-light': DAAKYI_COLORS.errorLight,
  'daakyi-error-dark': DAAKYI_COLORS.errorDark,
  
  'daakyi-text': DAAKYI_COLORS.text,
  'daakyi-text-secondary': DAAKYI_COLORS.textSecondary,
  'daakyi-text-muted': DAAKYI_COLORS.textMuted,
  'daakyi-text-light': DAAKYI_COLORS.textLight,
  
  'daakyi-border': DAAKYI_COLORS.border,
  'daakyi-border-light': DAAKYI_COLORS.borderLight,
  
  'daakyi-success': DAAKYI_COLORS.success,
  'daakyi-warning': DAAKYI_COLORS.warning,
  'daakyi-info': DAAKYI_COLORS.info
};

// CSS Custom Properties for dynamic theming
export const CSS_VARIABLES = `
:root {
  --daakyi-primary: ${DAAKYI_COLORS.primary};
  --daakyi-primary-hover: ${DAAKYI_COLORS.primaryHover};
  --daakyi-primary-light: ${DAAKYI_COLORS.primaryLight};
  --daakyi-primary-dark: ${DAAKYI_COLORS.primaryDark};
  
  --daakyi-secondary: ${DAAKYI_COLORS.secondary};
  --daakyi-secondary-hover: ${DAAKYI_COLORS.secondaryHover};
  --daakyi-secondary-light: ${DAAKYI_COLORS.secondaryLight};
  --daakyi-secondary-dark: ${DAAKYI_COLORS.secondaryDark};
  
  --daakyi-accent: ${DAAKYI_COLORS.accent};
  --daakyi-accent-hover: ${DAAKYI_COLORS.accentHover};
  --daakyi-accent-light: ${DAAKYI_COLORS.accentLight};
  --daakyi-accent-dark: ${DAAKYI_COLORS.accentDark};
  
  --daakyi-background: ${DAAKYI_COLORS.background};
  --daakyi-background-alt: ${DAAKYI_COLORS.backgroundAlt};
  --daakyi-background-card: ${DAAKYI_COLORS.backgroundCard};
  
  --daakyi-error: ${DAAKYI_COLORS.error};
  --daakyi-error-hover: ${DAAKYI_COLORS.errorHover};
  --daakyi-error-light: ${DAAKYI_COLORS.errorLight};
  --daakyi-error-dark: ${DAAKYI_COLORS.errorDark};
  
  --daakyi-text: ${DAAKYI_COLORS.text};
  --daakyi-text-secondary: ${DAAKYI_COLORS.textSecondary};
  --daakyi-text-muted: ${DAAKYI_COLORS.textMuted};
  --daakyi-text-light: ${DAAKYI_COLORS.textLight};
  
  --daakyi-border: ${DAAKYI_COLORS.border};
  --daakyi-border-light: ${DAAKYI_COLORS.borderLight};
  --daakyi-shadow: ${DAAKYI_COLORS.shadow};
  
  --daakyi-success: ${DAAKYI_COLORS.success};
  --daakyi-warning: ${DAAKYI_COLORS.warning};
  --daakyi-info: ${DAAKYI_COLORS.info};
}
`;

export default DAAKYI_COLORS;